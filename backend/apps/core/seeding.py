"""Mécanisme générique de seed de démonstration (images incluses), partagé par tous les
projets dérivés de ce starter.

Deux commandes de management, une par sens :

- `generate_demo_seed` (une par app métier avec upload d'images, ex.
  `apps/annuaire/management/commands/generate_demo_seed.py`) : crée N objets réalistes en
  base (avec de vraies images téléchargées via `download_seed_image`, libres de droit —
  Picsum, déterministe par seed), puis exporte le résultat (fixture Django + fichiers
  médias) dans `seed_data/<app_label>/` en local.
- `install_demo_seed` (générique, définie une seule fois dans `apps/core`, ci-dessous) :
  télécharge le dépôt GitHub partagé de seeds (`DEMO_SEED_REPO`), cherche le sous-dossier
  `<DEMO_SEED_PROJECT_SLUG>/<app_label>/` et, s'il existe, copie les médias puis charge la
  fixture (`loaddata`) ; sinon, message d'erreur explicite.

Le dossier `seed_data/` généré localement doit être poussé manuellement (une fois validé)
vers le dépôt GitHub `DEMO_SEED_REPO`, dans un sous-dossier portant le nom du projet
(`DEMO_SEED_PROJECT_SLUG`) — voir la documentation dans CLAUDE.md.
"""

import io
import shutil
import tempfile
import urllib.error
import urllib.request
import zipfile
from pathlib import Path

from django.conf import settings
from django.core.management import call_command
from django.core.management.base import BaseCommand, CommandError

SEED_DATA_DIR = settings.BASE_DIR / 'seed_data'


def download_seed_image(seed, width, height):
    """Télécharge une image libre de droit et déterministe (Picsum) : la même `seed`
    redonne toujours la même image, ce qui rend `generate_demo_seed` reproductible."""
    url = f'https://picsum.photos/seed/{seed}/{width}/{height}'
    try:
        with urllib.request.urlopen(url, timeout=15) as response:
            return response.read()
    except (urllib.error.URLError, TimeoutError) as exc:
        raise CommandError(
            f"Impossible de télécharger l'image de démonstration ({url}) : {exc}. "
            "generate_demo_seed nécessite un accès réseau vers picsum.photos."
        ) from exc


class BaseGenerateDemoSeedCommand(BaseCommand):
    """Classe de base pour les commandes `generate_demo_seed` propres à chaque app.

    Une sous-classe doit implémenter `generate(count)` (créer les objets en base, en
    utilisant `self.download_seed_image` pour les images) et définir `app_label`.
    """

    app_label = None  # ex. 'annuaire'

    def add_arguments(self, parser):
        parser.add_argument(
            '--count', type=int, default=10,
            help="Nombre d'éléments principaux à générer (défaut : 10).",
        )

    def download_seed_image(self, seed, width, height):
        return download_seed_image(seed, width, height)

    def generate(self, count):
        raise NotImplementedError('Les sous-classes doivent implémenter generate(count).')

    def handle(self, *args, **options):
        if not self.app_label:
            raise CommandError('app_label doit être défini sur la sous-classe.')

        self.stdout.write(self.style.MIGRATE_HEADING(f'\n=== Génération du seed « {self.app_label} » ===\n'))
        self.generate(options['count'])

        bundle_dir = SEED_DATA_DIR / self.app_label
        media_dir = bundle_dir / 'media'
        if bundle_dir.exists():
            shutil.rmtree(bundle_dir)
        media_dir.mkdir(parents=True)

        fixture_path = bundle_dir / 'fixtures.json'
        with open(fixture_path, 'w', encoding='utf-8') as f:
            call_command('dumpdata', self.app_label, indent=2, stdout=f)

        media_root = Path(settings.MEDIA_ROOT)
        copied = 0
        for path in media_root.rglob('*'):
            if path.is_file():
                dest = media_dir / path.relative_to(media_root)
                dest.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(path, dest)
                copied += 1

        self.stdout.write(self.style.SUCCESS(
            f'\n✓ Seed généré dans {bundle_dir} ({copied} fichier(s) média).'
        ))
        self.stdout.write(
            "  Pour le partager, poussez ce dossier vers le dépôt de seeds "
            f"(voir CLAUDE.md) sous {settings.DEMO_SEED_PROJECT_SLUG or '<slug-du-projet>'}/{self.app_label}/."
        )


class Command(BaseCommand):
    """`install_demo_seed` — générique, réutilisable telle quelle par tous les projets.

    Usage : docker compose exec backend python manage.py install_demo_seed <app_label>
    """

    help = "Installe le seed de démonstration (fixture + médias) d'une app depuis le dépôt de seeds partagé."

    def add_arguments(self, parser):
        parser.add_argument('app_label', help="Nom de l'app à installer, ex. 'annuaire'.")

    def handle(self, *args, **options):
        app_label = options['app_label']
        slug = settings.DEMO_SEED_PROJECT_SLUG
        if not slug:
            raise CommandError(
                "DEMO_SEED_PROJECT_SLUG n'est pas défini (settings ou variable d'environnement)."
            )

        repo = settings.DEMO_SEED_REPO
        self.stdout.write(f'Téléchargement du dépôt de seeds {repo}...')
        archive_url = f'https://github.com/{repo}/archive/refs/heads/main.zip'
        try:
            with urllib.request.urlopen(archive_url, timeout=30) as response:
                archive_bytes = response.read()
        except (urllib.error.URLError, TimeoutError) as exc:
            raise CommandError(f'Impossible de télécharger {archive_url} : {exc}') from exc

        with tempfile.TemporaryDirectory() as tmp:
            tmp_path = Path(tmp)
            with zipfile.ZipFile(io.BytesIO(archive_bytes)) as zf:
                zf.extractall(tmp_path)

            # L'archive GitHub contient un seul dossier racine <repo>-<branche>/.
            roots = [p for p in tmp_path.iterdir() if p.is_dir()]
            if not roots:
                raise CommandError('Archive de seeds vide ou invalide.')
            bundle_dir = roots[0] / slug / app_label

            if not bundle_dir.exists():
                raise CommandError(
                    f"Aucun seed de démonstration trouvé pour l'application « {app_label} » "
                    f"(projet « {slug} »). Générez-le d'abord avec generate_demo_seed, "
                    f'ou vérifiez qu\'il a bien été poussé vers {repo} sous {slug}/{app_label}/.'
                )

            media_src = bundle_dir / 'media'
            if media_src.exists():
                media_root = Path(settings.MEDIA_ROOT)
                copied = 0
                for path in media_src.rglob('*'):
                    if path.is_file():
                        dest = media_root / path.relative_to(media_src)
                        dest.parent.mkdir(parents=True, exist_ok=True)
                        shutil.copyfile(path, dest)
                        copied += 1
                self.stdout.write(f'  {copied} fichier(s) média copié(s).')

            fixture_path = bundle_dir / 'fixtures.json'
            if fixture_path.exists():
                call_command('loaddata', str(fixture_path))

        self.stdout.write(self.style.SUCCESS(f'\n✓ Seed « {app_label} » installé.'))

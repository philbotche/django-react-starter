# Django React Starter

Starter kit de production — Django 6 + React 18 + Tailwind CSS 4 + Docker.

## Stack

| Couche       | Technologie                              |
|---|---|
| Backend      | Django 6, Django REST Framework, JWT     |
| Frontend     | React 18, Vite, Tailwind CSS 4           |
| Base données | PostgreSQL 16                            |
| Infra        | Docker Compose, nginx, Gunicorn          |
| SEO          | react-helmet-async, sitemap.xml, robots.txt |

## Fonctionnalités incluses

- **Auth complète** : inscription, connexion, reset mot de passe par email
- **2 rôles** : `manager` (utilisateur standard) et `admin` (staff)
- **Gestion utilisateurs** : liste, détail, changement de rôle, suppression, impersonation
- **Paramètres site** : logo, favicon (upload via admin)
- **Formulaire de contact** avec envoi email
- **SEO** : Helmet, sitemap, robots.txt, headers sécurité nginx
- **Pages légales** : mentions légales, contact
- **Throttling** API par scope

## Démarrage rapide

```bash
git clone https://github.com/philbotche/django-react-starter.git mon-projet
cd mon-projet
cp .env.prod.example .env
docker compose up -d --build
docker compose exec backend python manage.py migrate
docker compose exec backend python manage.py createsuperuser
```

Accès : http://localhost

## Personnalisation

1. Renommer `MyApp` → votre nom d'app dans `index.html`, `App.jsx`, `AppHeader.jsx`, `AuthLayout.jsx`, `AppFooter.jsx`, `.env.prod.example`
2. Adapter les couleurs dans `index.css` (`--color-primary`, etc.)
3. Ajouter vos apps Django dans `backend/apps/` et les enregistrer dans `base.py` et `urls.py`
4. Ajouter vos pages React dans `frontend/src/pages/` et les routes dans `App.jsx`

## Production (VPS)

```bash
ln -sf .env.prod .env
docker compose -f docker-compose.yml -f docker-compose.prod.yml \
    --env-file .env.prod up -d --build
```

En production, `SECRET_KEY`, `DB_PASSWORD`, `ALLOWED_HOSTS` et `CORS_ALLOWED_ORIGINS` sont
**obligatoires** : le démarrage échoue (`ImproperlyConfigured`) si l'une de ces variables
manque dans `.env.prod`, plutôt que de tourner silencieusement avec les valeurs par défaut
faibles de développement.

### Sauvegarde de la base de données

```bash
./scripts/backup_db.sh                        # dump vers ./backups/, purge > 14 jours
./scripts/restore_db.sh backups/<fichier>.sql.gz   # restauration (destructive, confirmation requise)
```

En production, appeler le script avec les mêmes fichiers compose que ceux utilisés pour
lancer la stack :

```bash
COMPOSE_ARGS="-f docker-compose.yml -f docker-compose.prod.yml --env-file .env.prod" \
  ./scripts/backup_db.sh
```

À planifier via une tâche cron sur le VPS (ex. sauvegarde quotidienne à 2h) :

```cron
0 2 * * * cd /chemin/vers/monapp && COMPOSE_ARGS="-f docker-compose.yml -f docker-compose.prod.yml --env-file .env.prod" ./scripts/backup_db.sh >> /var/log/monapp-backup.log 2>&1
```

Voir `CLAUDE.md` pour le guide complet.

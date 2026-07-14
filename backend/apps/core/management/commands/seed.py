"""
Commande de seed pour les données de démonstration.
Usage : docker compose exec backend python manage.py seed

Personnaliser ce fichier avec les données de votre projet.
"""
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model

User = get_user_model()

DEMO_MANAGERS = [
    {
        'username':   'manager_demo',
        'first_name': 'Marie',
        'last_name':  'Dupont',
        'email':      'manager@demo.com',
        'password':   'Demo1234!',
        'role':       'manager',
    },
]


class Command(BaseCommand):
    help = 'Peuple la base avec des données de démonstration.'

    def handle(self, *args, **options):
        self.stdout.write(self.style.MIGRATE_HEADING('\n=== Seed ===\n'))

        self.stdout.write('  Gestionnaires...')
        for data in DEMO_MANAGERS:
            user, created = User.objects.get_or_create(
                username=data['username'],
                defaults={
                    'first_name': data['first_name'],
                    'last_name':  data['last_name'],
                    'email':      data['email'],
                    'role':       data['role'],
                    'is_staff':   False,
                },
            )
            if created:
                user.set_password(data['password'])
                user.save()
                self.stdout.write(f'    + {user.get_full_name()} ({user.username})')
            else:
                self.stdout.write(f'    = {user.get_full_name()} (existe déjà)')

        # Ajouter ici le seed des données métier de votre projet

        self.stdout.write('')
        self.stdout.write(self.style.SUCCESS('✓ Seed terminé !'))
        self.stdout.write('\n  Comptes de démonstration :')
        for d in DEMO_MANAGERS:
            self.stdout.write(f'    {d["username"]:<20} {d["password"]}')
        self.stdout.write('')

from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model

User = get_user_model()

SEED_USERS = [
    {
        'username': 'gestionnaire',
        'email': 'gestionnaire@example.com',
        'first_name': 'Demo',
        'last_name': 'Gestionnaire',
        'password': 'Manager123!',
        'role': 'manager',
    },
    {
        'username': 'admin_demo',
        'email': 'admin@example.com',
        'first_name': 'Demo',
        'last_name': 'Admin',
        'password': 'Admin1234!',
        'role': 'admin',
        'is_staff': True,
    },
]


class Command(BaseCommand):
    help = 'Crée des comptes utilisateurs de démonstration'

    def handle(self, *args, **options):
        created = 0
        for data in SEED_USERS:
            is_staff = data.pop('is_staff', False)
            password = data.pop('password')
            role = data.pop('role')

            user, is_new = User.objects.get_or_create(
                username=data['username'],
                defaults={**data, 'role': role, 'is_staff': is_staff},
            )
            if is_new:
                user.set_password(password)
                user.save()
                created += 1
                self.stdout.write(self.style.SUCCESS(
                    f'  ✓ {user.username} ({role}) — mot de passe : {password}'
                ))
            else:
                self.stdout.write(f'  — {user.username} (déjà existant)')

        self.stdout.write(self.style.SUCCESS(f'\n{created} utilisateur(s) créé(s).'))

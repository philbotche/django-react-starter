from django.core.management.base import BaseCommand
from django.core.mail import send_mail
from django.conf import settings


class Command(BaseCommand):
    help = 'Envoie un email de test pour vérifier la configuration SMTP'

    def add_arguments(self, parser):
        parser.add_argument('recipient', type=str, help='Adresse email destinataire')

    def handle(self, *args, **options):
        recipient = options['recipient']
        self.stdout.write(f'Backend email : {settings.EMAIL_BACKEND}')
        self.stdout.write(f'Hôte SMTP    : {settings.EMAIL_HOST}:{settings.EMAIL_PORT}')
        self.stdout.write(f'Expéditeur   : {settings.DEFAULT_FROM_EMAIL}')
        self.stdout.write(f'Destinataire : {recipient}')
        self.stdout.write('Envoi...')
        app_name = getattr(settings, 'APP_NAME', 'MyApp')
        try:
            send_mail(
                subject=f'[{app_name}] Test email',
                message='Ceci est un email de test. La configuration SMTP fonctionne.',
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[recipient],
                fail_silently=False,
            )
            self.stdout.write(self.style.SUCCESS('Email envoyé avec succès.'))
        except Exception as exc:
            self.stdout.write(self.style.ERROR(f'Échec : {exc}'))

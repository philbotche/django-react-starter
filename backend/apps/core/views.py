import logging
from django.conf import settings
from django.core.mail import send_mail
from rest_framework import permissions, status
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework.views import APIView
from .models import SiteSettings
from .serializers import SiteSettingsSerializer

logger = logging.getLogger(__name__)


class ContactThrottle(AnonRateThrottle):
    scope = 'contact'


class ContactView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = [ContactThrottle]

    def post(self, request):
        name = (request.data.get('name') or '').strip()
        email = (request.data.get('email') or '').strip()
        subject = (request.data.get('subject') or '').strip()
        message = (request.data.get('message') or '').strip()

        if not all([name, email, subject, message]):
            return Response({'detail': 'Tous les champs sont requis.'}, status=status.HTTP_400_BAD_REQUEST)

        if len(message) > 5000:
            return Response({'detail': 'Message trop long (max 5000 caractères).'}, status=status.HTTP_400_BAD_REQUEST)

        app_name = getattr(settings, 'APP_NAME', 'MyApp')
        full_message = (
            f'Message reçu via le formulaire de contact de {app_name}.\n\n'
            'De      : ' + name + ' <' + email + '>\n'
            'Sujet   : ' + subject + '\n\n'
            '---\n' + message + '\n---\n\n'
            'Répondre à : ' + email
        )

        try:
            send_mail(
                subject=f'[Contact {app_name}] ' + subject,
                message=full_message,
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[settings.EMAIL_HOST_USER or settings.DEFAULT_FROM_EMAIL],
                fail_silently=False,
            )
            logger.info('ContactView: message de %s <%s> envoyé.', name, email)
            return Response({'detail': 'Message envoyé avec succès.'}, status=status.HTTP_200_OK)
        except Exception as exc:
            logger.error('ContactView: échec envoi email — %s', exc)
            return Response({'detail': "Erreur lors de l'envoi. Veuillez réessayer."}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class SiteSettingsView(APIView):
    parser_classes = [MultiPartParser, FormParser]

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAdminUser()]

    def get(self, request):
        obj = SiteSettings.get_instance()
        return Response(SiteSettingsSerializer(obj, context={'request': request}).data)

    def patch(self, request):
        obj = SiteSettings.get_instance()
        serializer = SiteSettingsSerializer(obj, data=request.data, partial=True, context={'request': request})
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

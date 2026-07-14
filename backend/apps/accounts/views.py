from rest_framework import generics, permissions, viewsets, status
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied
from rest_framework.filters import SearchFilter
from rest_framework.mixins import ListModelMixin, RetrieveModelMixin, UpdateModelMixin
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import get_user_model
from django.contrib.auth.tokens import PasswordResetTokenGenerator
from django.utils.encoding import force_bytes, force_str
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.core.mail import send_mail
from django.conf import settings
import re
from .serializers import UserSerializer, RegisterSerializer, AdminUserSerializer, AdminCreateSerializer


class LoginRateThrottle(AnonRateThrottle):
    scope = 'login'

class RegisterRateThrottle(AnonRateThrottle):
    scope = 'register'

class PasswordResetRateThrottle(AnonRateThrottle):
    scope = 'password_reset'

User = get_user_model()


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = [permissions.AllowAny]
    throttle_classes = [RegisterRateThrottle]
    serializer_class = RegisterSerializer


class MeView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer

    def get_object(self):
        return self.request.user


class ChangePasswordView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        user = request.user
        current = request.data.get('current_password', '')
        new_pwd = request.data.get('new_password', '')
        confirm = request.data.get('confirm_password', '')

        if not user.check_password(current):
            return Response({'current_password': ['Mot de passe actuel incorrect.']},
                            status=status.HTTP_400_BAD_REQUEST)
        if len(new_pwd) < 8:
            return Response({'new_password': ['Le mot de passe doit contenir au moins 8 caractères.']},
                            status=status.HTTP_400_BAD_REQUEST)
        if not re.search(r'[A-Z]', new_pwd):
            return Response({'new_password': ['Le mot de passe doit contenir au moins une majuscule.']},
                            status=status.HTTP_400_BAD_REQUEST)
        if not re.search(r'[0-9]', new_pwd):
            return Response({'new_password': ['Le mot de passe doit contenir au moins un chiffre.']},
                            status=status.HTTP_400_BAD_REQUEST)
        if new_pwd != confirm:
            return Response({'confirm_password': ['Les mots de passe ne correspondent pas.']},
                            status=status.HTTP_400_BAD_REQUEST)
        user.set_password(new_pwd)
        user.save(update_fields=['password'])
        return Response({'detail': 'Mot de passe modifié avec succès.'}, status=status.HTTP_200_OK)


class PasswordResetRequestView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = [PasswordResetRateThrottle]

    def post(self, request):
        email = request.data.get('email', '').strip().lower()
        if not email:
            return Response({'email': ['Ce champ est requis.']}, status=status.HTTP_400_BAD_REQUEST)

        try:
            user = User.objects.get(email__iexact=email)
        except User.DoesNotExist:
            return Response(
                {'detail': 'Si cet email existe, un lien de réinitialisation a été envoyé.'},
                status=status.HTTP_200_OK,
            )

        token_gen = PasswordResetTokenGenerator()
        token = token_gen.make_token(user)
        uid = urlsafe_base64_encode(force_bytes(user.pk))
        reset_url = f"{settings.FRONTEND_URL}/reinitialisation-mot-de-passe/{uid}/{token}/"
        app_name = getattr(settings, 'APP_NAME', 'MyApp')

        send_mail(
            subject=f'Réinitialisation de votre mot de passe — {app_name}',
            message=f"""Bonjour {user.first_name or user.username},

Vous avez demandé la réinitialisation de votre mot de passe.
Cliquez sur le lien ci-dessous (valable 24 h) :

{reset_url}

Si vous n'avez pas fait cette demande, ignorez cet email.

— L'équipe {app_name}""",
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[user.email],
            fail_silently=False,
        )
        return Response(
            {'detail': 'Si cet email existe, un lien de réinitialisation a été envoyé.'},
            status=status.HTTP_200_OK,
        )


class PasswordResetConfirmView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = [PasswordResetRateThrottle]

    def post(self, request):
        uid = request.data.get('uid', '')
        token = request.data.get('token', '')
        new_pwd = request.data.get('new_password', '')
        confirm = request.data.get('confirm_password', '')

        if not all([uid, token, new_pwd, confirm]):
            return Response({'detail': 'Tous les champs sont requis.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            pk = force_str(urlsafe_base64_decode(uid))
            user = User.objects.get(pk=pk)
        except (User.DoesNotExist, ValueError, Exception):
            return Response({'detail': 'Lien invalide ou expiré.'}, status=status.HTTP_400_BAD_REQUEST)

        if not PasswordResetTokenGenerator().check_token(user, token):
            return Response({'detail': 'Lien invalide ou expiré.'}, status=status.HTTP_400_BAD_REQUEST)

        if len(new_pwd) < 8:
            return Response({'new_password': ['Au moins 8 caractères.']}, status=status.HTTP_400_BAD_REQUEST)
        if not re.search(r'[A-Z]', new_pwd):
            return Response({'new_password': ['Au moins une majuscule.']}, status=status.HTTP_400_BAD_REQUEST)
        if not re.search(r'[0-9]', new_pwd):
            return Response({'new_password': ['Au moins un chiffre.']}, status=status.HTTP_400_BAD_REQUEST)
        if new_pwd != confirm:
            return Response({'confirm_password': ['Les mots de passe ne correspondent pas.']},
                            status=status.HTTP_400_BAD_REQUEST)

        user.set_password(new_pwd)
        user.save(update_fields=['password'])
        return Response({'detail': 'Mot de passe réinitialisé avec succès.'}, status=status.HTTP_200_OK)


class AdminUserViewSet(ListModelMixin, RetrieveModelMixin, UpdateModelMixin,
                       viewsets.GenericViewSet):
    permission_classes = [permissions.IsAdminUser]
    serializer_class = AdminUserSerializer
    filter_backends = [SearchFilter]
    search_fields = ['username', 'email', 'first_name', 'last_name']
    http_method_names = ['get', 'patch', 'post', 'delete', 'head', 'options']

    def get_queryset(self):
        qs = User.objects.all().order_by('-date_joined')
        role = self.request.query_params.get('role')
        if role:
            qs = qs.filter(role=role)
        return qs

    @action(detail=True, methods=['delete'], url_path='delete')
    def delete_user(self, request, pk=None):
        target = self.get_object()
        if target.is_superuser:
            raise PermissionDenied('Ce compte ne peut pas être supprimé.')
        target.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=False, methods=['post'], url_path='create-admin')
    def create_admin(self, request):
        serializer = AdminCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response(AdminUserSerializer(user).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'], url_path='impersonate')
    def impersonate(self, request, pk=None):
        target = self.get_object()
        if target.is_staff or target.is_superuser:
            raise PermissionDenied("Impossible d'usurper l'identité d'un administrateur.")
        refresh = RefreshToken.for_user(target)
        return Response({
            'access':  str(refresh.access_token),
            'refresh': str(refresh),
            'user':    AdminUserSerializer(target).data,
        })

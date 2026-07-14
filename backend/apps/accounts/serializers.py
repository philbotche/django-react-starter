import re
from rest_framework import serializers
from django.contrib.auth import get_user_model
from .validators import validate_ci_phone, _extract_digits

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'role', 'phone']
        read_only_fields = ['id', 'role']


class AdminCreateSerializer(serializers.ModelSerializer):
    password         = serializers.CharField(write_only=True, min_length=8)
    password_confirm = serializers.CharField(write_only=True)

    class Meta:
        model  = User
        fields = ['username', 'email', 'first_name', 'last_name', 'password', 'password_confirm']

    def validate_first_name(self, value):
        value = value.strip()
        if len(value) < 2:
            raise serializers.ValidationError('Le prénom doit contenir au moins 2 caractères.')
        return value

    def validate_last_name(self, value):
        value = value.strip()
        if len(value) < 2:
            raise serializers.ValidationError('Le nom doit contenir au moins 2 caractères.')
        return value

    def validate_username(self, value):
        if len(value) < 3:
            raise serializers.ValidationError("Le nom d'utilisateur doit contenir au moins 3 caractères.")
        if not re.match(r'^[a-zA-Z0-9_\-]+$', value):
            raise serializers.ValidationError("Seuls les lettres, chiffres, tirets et underscores sont autorisés.")
        if User.objects.filter(username__iexact=value).exists():
            raise serializers.ValidationError("Ce nom d'utilisateur est déjà pris.")
        return value

    def validate_email(self, value):
        value = value.strip().lower()
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("Un compte avec cet email existe déjà.")
        return value

    def validate_password(self, value):
        if not re.search(r'[A-Z]', value):
            raise serializers.ValidationError('Le mot de passe doit contenir au moins une majuscule.')
        if not re.search(r'[a-z]', value):
            raise serializers.ValidationError('Le mot de passe doit contenir au moins une minuscule.')
        if not re.search(r'[0-9]', value):
            raise serializers.ValidationError('Le mot de passe doit contenir au moins un chiffre.')
        return value

    def validate(self, data):
        if data.get('password') != data.get('password_confirm'):
            raise serializers.ValidationError({'password_confirm': 'Les mots de passe ne correspondent pas.'})
        return data

    def create(self, validated_data):
        validated_data.pop('password_confirm')
        user = User.objects.create_user(
            role='admin', is_staff=True,
            **validated_data
        )
        return user


class AdminUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name',
                  'role', 'phone', 'date_joined', 'is_active', 'is_superuser']
        read_only_fields = ['id', 'username', 'email', 'first_name', 'last_name',
                            'phone', 'date_joined', 'is_active', 'is_superuser']

    def update(self, instance, validated_data):
        role = validated_data.get('role', instance.role)
        instance.role = role
        instance.is_staff = (role == User.ROLE_ADMIN)
        instance.save(update_fields=['role', 'is_staff'])
        return instance


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    password_confirm = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['username', 'email', 'first_name', 'last_name', 'password', 'password_confirm', 'phone']

    # ── Prénom ────────────────────────────────────────────────────────────────
    def validate_first_name(self, value):
        value = value.strip()
        if len(value) < 2:
            raise serializers.ValidationError('Le prénom doit contenir au moins 2 caractères.')
        if len(value) > 50:
            raise serializers.ValidationError('Le prénom ne peut pas dépasser 50 caractères.')
        if not re.match(r"^[a-zA-ZÀ-ÿ\s'\-]+$", value):
            raise serializers.ValidationError(
                'Le prénom ne doit contenir que des lettres, espaces, tirets ou apostrophes.'
            )
        return value

    # ── Nom ───────────────────────────────────────────────────────────────────
    def validate_last_name(self, value):
        value = value.strip()
        if len(value) < 2:
            raise serializers.ValidationError('Le nom doit contenir au moins 2 caractères.')
        if len(value) > 50:
            raise serializers.ValidationError('Le nom ne peut pas dépasser 50 caractères.')
        if not re.match(r"^[a-zA-ZÀ-ÿ\s'\-]+$", value):
            raise serializers.ValidationError(
                'Le nom ne doit contenir que des lettres, espaces, tirets ou apostrophes.'
            )
        return value

    # ── Nom d'utilisateur ─────────────────────────────────────────────────────
    def validate_username(self, value):
        if len(value) < 3:
            raise serializers.ValidationError(
                "Le nom d'utilisateur doit contenir au moins 3 caractères."
            )
        if len(value) > 30:
            raise serializers.ValidationError(
                "Le nom d'utilisateur ne peut pas dépasser 30 caractères."
            )
        if not re.match(r'^[a-zA-Z0-9_\-]+$', value):
            raise serializers.ValidationError(
                "Seuls les lettres, chiffres, tirets et underscores sont autorisés."
            )
        if re.match(r'^[_\-]|[_\-]$', value):
            raise serializers.ValidationError(
                "Le nom d'utilisateur ne peut pas commencer ou finir par un tiret ou underscore."
            )
        if User.objects.filter(username__iexact=value).exists():
            raise serializers.ValidationError("Ce nom d'utilisateur est déjà pris.")
        return value

    # ── Email ─────────────────────────────────────────────────────────────────
    def validate_email(self, value):
        value = value.strip().lower()
        if len(value) > 254:
            raise serializers.ValidationError("L'adresse email est trop longue.")
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("Un compte avec cet email existe déjà.")
        return value

    # ── Téléphone ─────────────────────────────────────────────────────────────
    def validate_phone(self, value):
        if not value or not value.strip():
            return None  # stocké NULL → pas de conflit d'unicité sur les valeurs vides
        validate_ci_phone(value)
        normalized = f'+225{_extract_digits(value)}'
        if User.objects.filter(phone=normalized).exists():
            raise serializers.ValidationError('Ce numéro de téléphone est déjà associé à un compte.')
        return normalized

    # ── Mot de passe ──────────────────────────────────────────────────────────
    def validate_password(self, value):
        if len(value) < 8:
            raise serializers.ValidationError(
                'Le mot de passe doit contenir au moins 8 caractères.'
            )
        if not re.search(r'[A-Z]', value):
            raise serializers.ValidationError(
                'Le mot de passe doit contenir au moins une majuscule.'
            )
        if not re.search(r'[a-z]', value):
            raise serializers.ValidationError(
                'Le mot de passe doit contenir au moins une minuscule.'
            )
        if not re.search(r'[0-9]', value):
            raise serializers.ValidationError(
                'Le mot de passe doit contenir au moins un chiffre.'
            )
        return value

    # ── Correspondance des mots de passe ─────────────────────────────────────
    def validate(self, data):
        if data.get('password') != data.get('password_confirm'):
            raise serializers.ValidationError(
                {'password_confirm': 'Les mots de passe ne correspondent pas.'}
            )
        return data

    def create(self, validated_data):
        validated_data.pop('password_confirm', None)
        return User.objects.create_user(role='manager', **validated_data)

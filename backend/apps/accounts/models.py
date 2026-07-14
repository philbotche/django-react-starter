from django.contrib.auth.models import AbstractUser
from django.db import models
from .validators import validate_ci_phone


class User(AbstractUser):
    ROLE_MANAGER = 'manager'
    ROLE_ADMIN = 'admin'

    ROLE_CHOICES = [
        (ROLE_MANAGER, 'Gestionnaire'),
        (ROLE_ADMIN, 'Administrateur'),
    ]

    # AbstractUser définit username comme unique. On force aussi email et phone.
    email = models.EmailField(unique=True)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default=ROLE_MANAGER)
    phone = models.CharField(
        max_length=20,
        blank=True,
        null=True,
        unique=True,
        validators=[validate_ci_phone],
    )

    REQUIRED_FIELDS = ['email', 'role']

    class Meta:
        verbose_name = 'Utilisateur'
        verbose_name_plural = 'Utilisateurs'

    @property
    def is_manager(self):
        return self.role == self.ROLE_MANAGER

    @property
    def is_admin_user(self):
        return self.role == self.ROLE_ADMIN

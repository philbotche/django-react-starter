from .base import *
import os
from django.core.exceptions import ImproperlyConfigured


def _require_env(name):
    value = os.environ.get(name)
    if not value:
        raise ImproperlyConfigured(
            f"La variable d'environnement '{name}' est obligatoire en production."
        )
    return value


DEBUG = False

# Pas de valeur par défaut ici : un déploiement prod avec un secret manquant doit
# échouer au démarrage plutôt que de tourner silencieusement avec la clé faible
# 'change-me-in-production' définie en fallback dans base.py.
SECRET_KEY = _require_env('SECRET_KEY')
DATABASES['default']['PASSWORD'] = _require_env('DB_PASSWORD')

ALLOWED_HOSTS = _require_env('ALLOWED_HOSTS').split(',')

CORS_ALLOWED_ORIGINS = _require_env('CORS_ALLOWED_ORIGINS').split(',')
CORS_ALLOW_CREDENTIALS = True

# Django est derrière un reverse proxy (nginx système) — lire le header X-Forwarded-Proto
SECURE_PROXY_SSL_HEADER = ('HTTP_X_FORWARDED_PROTO', 'https')
USE_X_FORWARDED_HOST = True

SECURE_BROWSER_XSS_FILTER = True
SECURE_CONTENT_TYPE_NOSNIFF = True
X_FRAME_OPTIONS = 'DENY'
SECURE_SSL_REDIRECT = True
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
# HSTS : force HTTPS pendant 1 an, y compris pour les sous-domaines
SECURE_HSTS_SECONDS = 31536000
SECURE_HSTS_INCLUDE_SUBDOMAINS = True
SECURE_HSTS_PRELOAD = True

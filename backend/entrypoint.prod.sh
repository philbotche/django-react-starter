#!/bin/sh
set -e

# Forcé en dur : ce script ne doit jamais dépendre de la présence de
# DJANGO_SETTINGS_MODULE dans le .env pour éviter un retour silencieux vers
# config.settings.development (DEBUG=True) en cas d'oubli de configuration.
export DJANGO_SETTINGS_MODULE=config.settings.production

echo "Collecting static files..."
python manage.py collectstatic --noinput

echo "Applying migrations..."
python manage.py migrate --noinput

echo "Starting Gunicorn..."
exec gunicorn config.wsgi:application \
    --bind 0.0.0.0:8000 \
    --workers 3 \
    --timeout 120 \
    --access-logfile - \
    --error-logfile -

# CLAUDE.md — django-react-starter

Starter kit réutilisable Django + React + Tailwind CSS + Docker.
Fork ce repo pour démarrer un nouveau projet. Supprimer ce fichier et créer un CLAUDE.md propre au projet.

## Commandes courantes

### Développement

```bash
# Copier les variables d'environnement
cp .env.prod.example .env

# Démarrer
docker compose up -d --build

# Migrations
docker compose exec backend python manage.py makemigrations
docker compose exec backend python manage.py migrate

# Créer un superutilisateur (saisir "admin" quand Django demande le rôle)
docker compose exec backend python manage.py createsuperuser

# Peupler la base avec des données de démo
docker compose exec backend python manage.py seed
docker compose exec backend python manage.py seed_users

# Lancer les tests
docker compose exec backend python manage.py test
```

### Production (VPS)

```bash
ln -sf .env.prod .env
docker compose -f docker-compose.yml -f docker-compose.prod.yml \
    --env-file .env.prod up -d --build
```

## Architecture

### Services Docker

```
docker-compose.yml          # base commune — aucun port exposé
docker-compose.override.yml # dev : ports 80/8000/5173/5432 (chargé auto)
docker-compose.prod.yml     # prod : Gunicorn, build Vite statique, nginx interne
```

### Backend Django (`backend/`)

- `config/settings/` — `base.py`, `development.py`, `production.py`
- `config/urls.py` — toutes les routes sous `/api/` + `/sitemap.xml` + `/robots.txt`
- `apps/accounts/` — User custom (AbstractUser + role manager/admin), JWT, reset MDP, impersonation
- `apps/core/` — SiteSettings (logo/favicon), ContactView, commandes seed/test_email

**Auth :** JWT via simplejwt. Access 1h, refresh 7j avec rotation.
**Permissions :** `is_staff = True` ↔ rôle `admin`.

### Frontend React (`frontend/src/`)

- `lib/api.js` — Axios + intercepteur 401 → refresh → redirect /connexion
- `context/AuthContext.jsx` — user, login, logout, impersonation
- `App.jsx` — Routeur avec PrivateRoute (vérification role)
- `components/layout/` — AppHeader, AppFooter, AdminLayout, ManagerLayout
- `components/ui/` — Button, Input, PasswordStrength, ImpersonationBanner
- `pages/auth/` — Login, Register, ForgotPassword, ResetPassword
- `pages/admin/` — Dashboard, Users, UserDetail, Settings
- `pages/manager/` — Dashboard, Settings

### SEO (prêt à l'emploi)

- `react-helmet-async` : `<Helmet>` sur les pages publiques
- `/sitemap.xml` : généré par Django (ajouter vos modèles dans `config/urls.py`)
- `/robots.txt` : généré par Django
- nginx : proxy `/sitemap.xml` et `/robots.txt` → backend

## Ajouter une app métier

### Backend

```bash
# Créer l'app
docker compose exec backend python manage.py startapp myapp
mv backend/myapp backend/apps/myapp

# Ajouter à INSTALLED_APPS dans base.py
# Créer models.py, serializers.py, views.py, urls.py
# Ajouter dans config/urls.py : path('api/myapp/', include('apps.myapp.urls'))
```

### Frontend

```jsx
// Créer frontend/src/pages/MyPage.jsx
// Ajouter la route dans App.jsx
// Ajouter le lien nav dans AdminLayout.jsx ou ManagerLayout.jsx
```

## Règles importantes

- **Ne jamais déplacer l'admin Django** vers `/admin/` — cette URL est prise par React Router.
- **`ln -sf .env.prod .env`** est obligatoire sur le VPS avant tout `docker compose`.
- **`docker-compose.override.yml`** ne doit pas être utilisé en prod.
- **`NGINX_PORT`** doit être unique par instance sur un même VPS.
- Le champ `role` du User est demandé par `createsuperuser` grâce à `REQUIRED_FIELDS`.
- En production, `SECRET_KEY`/`DB_PASSWORD`/`ALLOWED_HOSTS`/`CORS_ALLOWED_ORIGINS` sont
  obligatoires (`config/settings/production.py` lève `ImproperlyConfigured` sinon) — ne
  jamais réintroduire de valeur par défaut pour ces variables dans `production.py`.
- `entrypoint.prod.sh` force `DJANGO_SETTINGS_MODULE=config.settings.production` en dur ;
  ne pas dépendre uniquement du `.env` pour ce choix (risque de retomber sur
  `development`/`DEBUG=True` en cas d'oubli).

## Piège fréquent pour les pages React construites sur ce starter

Un formulaire d'édition (page détail avec `useEffect` qui charge des données via l'`id` de
l'URL puis les place dans le state du formulaire) peut, en `React.StrictMode` (dev), voir son
effet invoqué deux fois : si une réponse plus ancienne résout après une plus récente, ou si
l'utilisateur modifie déjà le formulaire pendant le second appel, l'état édité peut être
silencieusement écrasé. Prévoir un flag `ignore` sur le nettoyage de l'effet dès qu'une page
de ce type est ajoutée à un projet issu de ce starter :

```jsx
useEffect(() => {
  let ignore = false
  api.get(`/mymodel/${id}/`).then(({ data }) => { if (!ignore) setForm(data) })
  return () => { ignore = true }
}, [id])
```

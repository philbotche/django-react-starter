# Démarrage d'un nouveau projet avec Claude Code

## 1. Cloner et raccrocher à votre repo

```bash
git clone https://github.com/philbotche/django-react-starter.git mon-projet
cd mon-projet

git remote set-url origin https://github.com/VOTRE_USERNAME/mon-projet.git
git push -u origin main

cp .env.prod.example .env
# Éditer .env : APP_NAME, DB_NAME, DB_PASSWORD, etc.

docker compose up -d --build
docker compose exec backend python manage.py migrate
docker compose exec backend python manage.py createsuperuser
```

Accès : http://localhost

---

## 2. Prompt de démarrage pour Claude Code

Copiez-collez ce prompt au début de chaque nouvelle session Claude Code, en remplissant les parties entre crochets.

---

> Je démarre un nouveau projet web appelé **[NOM DU PROJET]** basé sur le starter `philbotche/django-react-starter`.
>
> **Stack :** Django 6 + React 18 + Tailwind CSS 4 + Docker Compose + PostgreSQL.
>
> **Architecture :**
> - Toutes les routes backend sous `/api/`. L'admin Django est à `/api/admin/` (pas `/admin/` — réservé à React Router).
> - Dev : nginx :80 → `/api/*` → Django :8000 | `/` → Vite :5173
> - Prod : `docker compose -f docker-compose.yml -f docker-compose.prod.yml --env-file .env.prod`
> - `ln -sf .env.prod .env` est obligatoire sur le VPS avant tout docker compose.
>
> **Auth JWT :** Access 1h / refresh 7j. `localStorage` pour les tokens. `AuthContext` expose `user`, `login`, `logout`, `startImpersonation`, `stopImpersonation`.
>
> **Rôles :** `manager` (utilisateur standard, `is_staff=False`) et `admin` (`is_staff=True`). Pas de rôle visiteur.
>
> **Ce qui est déjà en place (ne pas recréer) :**
> - App `accounts` : User custom, JWT, inscription, reset MDP, impersonation
> - App `core` : SiteSettings (logo/favicon), formulaire contact, `test_email`, `seed_users`
> - Frontend : AuthContext, Axios avec intercepteur 401, PrivateRoute, pages auth complètes, gestion utilisateurs admin, paramètres site, mentions légales, contact, react-helmet-async, sitemap.xml, robots.txt
>
> **Ce que je veux construire :**
> [Décrire votre fonctionnalité métier ici]
>
> **Conventions à respecter :**
> - Nouvelles apps Django dans `backend/apps/[nomapp]/`, enregistrées dans `INSTALLED_APPS` et `config/urls.py`
> - Nouvelles pages React dans `frontend/src/pages/[nomapp]/`, routes ajoutées dans `App.jsx`
> - Nav admin : ajouter les items dans `AdminLayout.jsx` → `NAV_ITEMS`
> - Nav gestionnaire : ajouter les items dans `ManagerLayout.jsx` → `NAV_ITEMS`
> - Tokens CSS via `var(--color-primary)` etc., définis dans `index.css`
> - Icônes via `material-symbols-outlined` (Google Fonts, déjà chargé)
> - Emails : créer un `emails.py` dans l'app avec `try/except` + `logger.error()`, jamais `fail_silently=True`
> - Tests Django dans `tests.py` de chaque app

---

## 3. Personnalisation initiale

Avant de commencer le développement, remplacer `MyApp` dans ces fichiers :

| Fichier | Ce qu'il faut changer |
|---|---|
| `frontend/index.html` | `<title>MyApp</title>` |
| `frontend/src/pages/HomePage.jsx` | Titre, description, meta SEO |
| `frontend/src/components/layout/AppHeader.jsx` | Nom du logo texte |
| `frontend/src/components/layout/AppFooter.jsx` | Nom dans le copyright |
| `frontend/src/components/auth/AuthLayout.jsx` | `BRAND.name`, `BRAND.tagline`, `BRAND.features` |
| `.env.prod.example` | `APP_NAME`, `FRONTEND_URL`, emails |

Adapter les couleurs dans `frontend/src/index.css` (`--color-primary`, etc.).

---

## 4. Ajouter une fonctionnalité métier

### Backend

```bash
# Créer l'app
docker compose exec backend python manage.py startapp monapp
# Déplacer dans apps/
docker compose run --rm backend bash -c "mv monapp apps/monapp"
```

Puis dans `backend/config/settings/base.py` :
```python
'apps.monapp',  # ajouter dans INSTALLED_APPS
```

Dans `backend/config/urls.py` :
```python
path('api/monapp/', include('apps.monapp.urls')),
```

### Frontend

1. Créer `frontend/src/pages/monapp/MaPage.jsx`
2. Ajouter la route dans `App.jsx`
3. Ajouter le lien nav dans `AdminLayout.jsx` ou `ManagerLayout.jsx` → `NAV_ITEMS`

### SEO (pages publiques)

```jsx
import { Helmet } from 'react-helmet-async'

<Helmet>
  <title>Ma page — MonApp</title>
  <meta name="description" content="Description de 160 caractères max." />
</Helmet>
```

Pour indexer vos modèles dans le sitemap, ajouter dans `backend/config/urls.py` :
```python
from apps.monapp.sitemaps import MonModelSitemap

_sitemaps = {
    'monmodel': MonModelSitemap,
}
```

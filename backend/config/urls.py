from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.contrib.sitemaps.views import sitemap
from django.http import HttpResponse
from rest_framework.throttling import AnonRateThrottle
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

# Importer les sitemaps de vos apps métier ici
# from apps.myapp.sitemaps import MyModelSitemap

_sitemaps = {
    # 'mymodel': MyModelSitemap,
}


class LoginThrottle(AnonRateThrottle):
    scope = 'login'


class ThrottledTokenObtainPairView(TokenObtainPairView):
    throttle_classes = [LoginThrottle]


def robots_txt(request):
    lines = [
        'User-agent: *',
        'Allow: /',
        'Disallow: /admin/',
        'Disallow: /gestionnaire/',
        f'Sitemap: {settings.FRONTEND_URL}/sitemap.xml',
    ]
    return HttpResponse('\n'.join(lines), content_type='text/plain')


urlpatterns = [
    # SEO — accessibles à la racine (proxy nginx vers le backend)
    path('sitemap.xml', sitemap, {'sitemaps': _sitemaps}, name='sitemap'),
    path('robots.txt', robots_txt, name='robots-txt'),
    # API
    path('api/admin/', admin.site.urls),
    path('api/token/', ThrottledTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/accounts/', include('apps.accounts.urls')),
    path('api/settings/', include('apps.core.urls')),
    # Ajouter vos apps métier ici
    # path('api/myapp/', include('apps.myapp.urls')),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

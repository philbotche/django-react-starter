from django.urls import path
from .views import ContactView, SiteSettingsView

urlpatterns = [
    path('', SiteSettingsView.as_view(), name='site-settings'),
    path('contact/', ContactView.as_view(), name='contact'),
]

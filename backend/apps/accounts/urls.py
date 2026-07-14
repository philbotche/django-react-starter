from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import RegisterView, MeView, ChangePasswordView, AdminUserViewSet, PasswordResetRequestView, PasswordResetConfirmView

admin_router = DefaultRouter()
admin_router.register(r"users", AdminUserViewSet, basename="admin-user")

urlpatterns = [
    path("register/",               RegisterView.as_view(),             name="register"),
    path("me/",                     MeView.as_view(),                   name="me"),
    path("change-password/",        ChangePasswordView.as_view(),       name="change-password"),
    path("password-reset/",         PasswordResetRequestView.as_view(), name="password-reset"),
    path("password-reset/confirm/", PasswordResetConfirmView.as_view(), name="password-reset-confirm"),
    path("admin/",                  include(admin_router.urls)),
]

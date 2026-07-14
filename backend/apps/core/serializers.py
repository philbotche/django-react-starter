from rest_framework import serializers
from .models import SiteSettings

class SiteSettingsSerializer(serializers.ModelSerializer):
    logo_url    = serializers.SerializerMethodField()
    favicon_url = serializers.SerializerMethodField()

    class Meta:
        model  = SiteSettings
        fields = ["logo", "favicon", "logo_url", "favicon_url", "garde_period_days", "updated_at"]
        extra_kwargs = {"logo": {"write_only": True, "required": False},
                        "favicon": {"write_only": True, "required": False}}

    def get_logo_url(self, obj):
        return obj.logo.url if obj.logo else None

    def get_favicon_url(self, obj):
        return obj.favicon.url if obj.favicon else None

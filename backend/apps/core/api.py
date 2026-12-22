from rest_framework import serializers, views
from rest_framework.response import Response

from .models import HeroSlide, PageContent, SiteSettings


class SiteSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = SiteSettings
        fields = [
            "school_name",
            "tagline",
            "logo",
            "logo_alt",
            "address",
            "phone_primary",
            "phone_secondary",
            "email",
            "office_hours",
            "map_embed_url",
            "facebook_url",
            "youtube_url",
            "instagram_url",
            "admission_banner_active",
            "admission_banner_text",
        ]


class HeroSlideSerializer(serializers.ModelSerializer):
    class Meta:
        model = HeroSlide
        fields = [
            "id",
            "eyebrow",
            "title",
            "subtitle",
            "image",
            "image_alt",
            "primary_cta_label",
            "primary_cta_url",
            "secondary_cta_label",
            "secondary_cta_url",
            "display_order",
        ]


class PageContentSerializer(serializers.ModelSerializer):
    class Meta:
        model = PageContent
        fields = [
            "section_key",
            "eyebrow",
            "title",
            "body",
            "image",
            "image_alt",
            "attribution",
            "display_order",
        ]


class SiteBundleAPIView(views.APIView):
    """Returns site settings, active hero slides, and active page sections."""

    def get(self, request):
        settings_obj = SiteSettings.get_solo()
        slides = HeroSlide.objects.filter(is_active=True)
        sections = PageContent.objects.filter(is_active=True)
        context = {"request": request}
        return Response(
            {
                "settings": SiteSettingsSerializer(settings_obj, context=context).data,
                "hero_slides": HeroSlideSerializer(slides, many=True, context=context).data,
                "page_contents": {
                    section.section_key: PageContentSerializer(section, context=context).data
                    for section in sections
                },
            }
        )

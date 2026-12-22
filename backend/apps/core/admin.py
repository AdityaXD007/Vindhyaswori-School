from django.contrib import admin

from .admin_utils import image_preview_html
from .models import HeroSlide, PageContent, SiteSettings
from .revalidation import trigger_frontend_revalidation

admin.site.site_header = "Vindhyaswori Adarsha Boarding School — Admin"
admin.site.site_title = "VABS Admin"
admin.site.index_title = "School Website Management"


class RevalidatingAdminMixin:
    """Trigger Next.js on-demand revalidation when staff save or delete content."""

    revalidation_tags: list[str] = []
    revalidation_paths: list[str] = ["/"]

    def save_model(self, request, obj, form, change):
        super().save_model(request, obj, form, change)
        trigger_frontend_revalidation(tags=self.revalidation_tags, paths=self.revalidation_paths)

    def delete_model(self, request, obj):
        super().delete_model(request, obj)
        trigger_frontend_revalidation(tags=self.revalidation_tags, paths=self.revalidation_paths)


@admin.register(SiteSettings)
class SiteSettingsAdmin(RevalidatingAdminMixin, admin.ModelAdmin):
    revalidation_tags = ["site"]
    revalidation_paths = ["/", "/about", "/contact", "/admissions"]
    list_display = ("school_name", "phone_primary", "email", "logo_preview", "updated_at")
    readonly_fields = ("logo_preview", "updated_at")
    fieldsets = (
        (
            "School Identity",
            {"fields": ("school_name", "tagline", "logo", "logo_alt", "logo_preview")},
        ),
        (
            "Contact & Location",
            {
                "fields": (
                    "address",
                    "phone_primary",
                    "phone_secondary",
                    "email",
                    "office_hours",
                    "map_embed_url",
                )
            },
        ),
        ("Social Links", {"fields": ("facebook_url", "youtube_url", "instagram_url")}),
        ("Admission Banner", {"fields": ("admission_banner_active", "admission_banner_text")}),
        ("Metadata", {"fields": ("updated_at",)}),
    )

    def has_add_permission(self, request):
        return not SiteSettings.objects.exists() and super().has_add_permission(request)

    def has_delete_permission(self, request, obj=None):
        return False

    @admin.display(description="Logo preview")
    def logo_preview(self, obj):
        return image_preview_html(obj.logo, height=52)


@admin.register(HeroSlide)
class HeroSlideAdmin(RevalidatingAdminMixin, admin.ModelAdmin):
    revalidation_tags = ["site", "hero"]
    revalidation_paths = ["/"]
    list_display = ("title", "image_preview", "display_order", "is_active", "updated_at")
    list_editable = ("display_order", "is_active")
    list_filter = ("is_active",)
    search_fields = ("title", "eyebrow", "subtitle")
    readonly_fields = ("image_preview", "created_at", "updated_at")
    fieldsets = (
        ("Slide Text", {"fields": ("eyebrow", "title", "subtitle")}),
        ("Banner Image", {"fields": ("image", "image_alt", "image_preview")}),
        (
            "Call-to-Action Buttons",
            {
                "fields": (
                    "primary_cta_label",
                    "primary_cta_url",
                    "secondary_cta_label",
                    "secondary_cta_url",
                )
            },
        ),
        ("Ordering & Visibility", {"fields": ("display_order", "is_active")}),
    )

    @admin.display(description="Preview")
    def image_preview(self, obj):
        return image_preview_html(obj.image, height=52)


@admin.register(PageContent)
class PageContentAdmin(RevalidatingAdminMixin, admin.ModelAdmin):
    revalidation_tags = ["site", "pages"]
    revalidation_paths = ["/", "/about", "/academics", "/admissions"]
    list_display = (
        "section_key",
        "title",
        "image_preview",
        "display_order",
        "is_active",
        "updated_at",
    )
    list_editable = ("display_order", "is_active")
    list_filter = ("is_active",)
    search_fields = ("title", "body", "attribution")
    readonly_fields = ("image_preview", "updated_at")

    @admin.display(description="Preview")
    def image_preview(self, obj):
        return image_preview_html(obj.image, height=52)

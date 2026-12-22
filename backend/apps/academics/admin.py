from django.contrib import admin

from apps.core.admin import RevalidatingAdminMixin
from apps.core.admin_utils import image_preview_html

from .models import AcademicLevel, ExtracurricularActivity, Facility


@admin.register(AcademicLevel)
class AcademicLevelAdmin(RevalidatingAdminMixin, admin.ModelAdmin):
    revalidation_tags = ["academics"]
    revalidation_paths = ["/", "/academics"]
    list_display = ("name", "grade_range", "image_preview", "display_order", "is_active")
    list_editable = ("display_order", "is_active")
    list_filter = ("is_active",)
    search_fields = ("name", "grade_range", "summary")
    prepopulated_fields = {"slug": ("name",)}
    readonly_fields = ("image_preview", "updated_at")

    @admin.display(description="Preview")
    def image_preview(self, obj):
        return image_preview_html(obj.image)


@admin.register(ExtracurricularActivity)
class ExtracurricularActivityAdmin(RevalidatingAdminMixin, admin.ModelAdmin):
    revalidation_tags = ["academics"]
    revalidation_paths = ["/academics"]
    list_display = ("title", "category", "image_preview", "display_order", "is_active")
    list_editable = ("display_order", "is_active")
    list_filter = ("category", "is_active")
    search_fields = ("title", "description")
    readonly_fields = ("image_preview",)

    @admin.display(description="Preview")
    def image_preview(self, obj):
        return image_preview_html(obj.image)


@admin.register(Facility)
class FacilityAdmin(RevalidatingAdminMixin, admin.ModelAdmin):
    revalidation_tags = ["facilities"]
    revalidation_paths = ["/", "/facilities"]
    list_display = ("title", "image_preview", "display_order", "is_active")
    list_editable = ("display_order", "is_active")
    list_filter = ("is_active",)
    search_fields = ("title", "description")
    prepopulated_fields = {"slug": ("title",)}
    readonly_fields = ("image_preview", "updated_at")

    @admin.display(description="Preview")
    def image_preview(self, obj):
        return image_preview_html(obj.image)

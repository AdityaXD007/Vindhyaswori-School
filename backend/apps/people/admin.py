from django.contrib import admin

from apps.core.admin import RevalidatingAdminMixin
from apps.core.admin_utils import image_preview_html

from .models import StaffMember


@admin.register(StaffMember)
class StaffMemberAdmin(RevalidatingAdminMixin, admin.ModelAdmin):
    revalidation_tags = ["staff"]
    revalidation_paths = ["/about", "/faculty"]
    list_display = (
        "full_name",
        "role_title",
        "group",
        "department",
        "photo_preview",
        "display_order",
        "is_active",
    )
    list_editable = ("display_order", "is_active")
    list_filter = ("group", "is_active", "department")
    search_fields = ("full_name", "role_title", "department", "qualification")
    readonly_fields = ("photo_preview", "updated_at")
    fieldsets = (
        (
            "Profile",
            {"fields": ("full_name", "role_title", "group", "department", "qualification", "bio")},
        ),
        ("Photo", {"fields": ("photo", "photo_alt", "photo_preview")}),
        ("Ordering & Visibility", {"fields": ("display_order", "is_active")}),
    )

    @admin.display(description="Photo")
    def photo_preview(self, obj):
        return image_preview_html(obj.photo)

from django.contrib import admin

from apps.core.admin import RevalidatingAdminMixin
from apps.core.admin_forms import BSADDateFormMixin
from apps.core.admin_utils import image_preview_html
from apps.core.dates import format_dual_date_label

from .models import GalleryAlbum, GalleryPhoto


class GalleryAlbumAdminForm(BSADDateFormMixin):
    bs_date_fields = ("event_date",)

    class Meta:
        model = GalleryAlbum
        fields = "__all__"


class GalleryPhotoInline(admin.TabularInline):
    model = GalleryPhoto
    extra = 2
    fields = ("photo_preview", "image", "alt_text", "caption", "display_order")
    readonly_fields = ("photo_preview",)

    @admin.display(description="Preview")
    def photo_preview(self, obj):
        return image_preview_html(obj.image, height=44)


@admin.register(GalleryAlbum)
class GalleryAlbumAdmin(RevalidatingAdminMixin, admin.ModelAdmin):
    form = GalleryAlbumAdminForm
    inlines = [GalleryPhotoInline]
    revalidation_tags = ["gallery"]
    revalidation_paths = ["/", "/gallery"]
    list_display = (
        "title",
        "category",
        "dual_event_date",
        "cover_preview",
        "display_order",
        "is_published",
    )
    list_editable = ("display_order", "is_published")
    list_filter = ("category", "is_published")
    search_fields = ("title", "description")
    prepopulated_fields = {"slug": ("title",)}
    readonly_fields = ("cover_preview",)
    fieldsets = (
        ("Album Details", {"fields": ("title", "slug", "category", "description")}),
        ("Date (Enter AD or BS)", {"fields": ("event_date", "event_date_bs")}),
        ("Cover Image", {"fields": ("cover_image", "cover_image_alt", "cover_preview")}),
        ("Ordering & Visibility", {"fields": ("display_order", "is_published")}),
    )

    @admin.display(description="Date (BS / AD)", ordering="event_date")
    def dual_event_date(self, obj):
        return format_dual_date_label(obj.event_date)

    @admin.display(description="Cover")
    def cover_preview(self, obj):
        return image_preview_html(obj.cover_image)

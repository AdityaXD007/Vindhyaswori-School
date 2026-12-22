from django.contrib import admin

from apps.core.admin import RevalidatingAdminMixin
from apps.core.admin_forms import BSADDateFormMixin
from apps.core.admin_utils import image_preview_html
from apps.core.dates import format_dual_date_label

from .models import CalendarEvent, NewsEvent, Notice, NoticeAttachment


class NoticeAdminForm(BSADDateFormMixin):
    bs_date_fields = ("published_date",)

    class Meta:
        model = Notice
        fields = "__all__"


class NewsEventAdminForm(BSADDateFormMixin):
    bs_date_fields = ("event_date", "end_date")

    class Meta:
        model = NewsEvent
        fields = "__all__"


class CalendarEventAdminForm(BSADDateFormMixin):
    bs_date_fields = ("start_date", "end_date")

    class Meta:
        model = CalendarEvent
        fields = "__all__"


class NoticeAttachmentInline(admin.TabularInline):
    model = NoticeAttachment
    extra = 1
    fields = ("title", "file", "file_preview", "display_order")
    readonly_fields = ("file_preview",)

    @admin.display(description="Preview")
    def file_preview(self, obj):
        if obj.pk and obj.file and obj.is_image:
            return image_preview_html(obj.file, height=40)
        if obj.pk and obj.file:
            return "PDF / File attached"
        return "—"


@admin.register(Notice)
class NoticeAdmin(RevalidatingAdminMixin, admin.ModelAdmin):
    form = NoticeAdminForm
    inlines = [NoticeAttachmentInline]
    revalidation_tags = ["notices"]
    revalidation_paths = ["/", "/notices"]
    list_display = (
        "title",
        "category",
        "dual_published_date",
        "is_pinned",
        "display_order",
        "is_published",
    )
    list_editable = ("is_pinned", "display_order", "is_published")
    list_filter = ("category", "is_pinned", "is_published")
    search_fields = ("title", "summary", "body")
    prepopulated_fields = {"slug": ("title",)}
    fieldsets = (
        ("Notice Details", {"fields": ("title", "slug", "category", "summary", "body")}),
        ("Date (Enter AD or BS)", {"fields": ("published_date", "published_date_bs")}),
        ("Publishing & Ordering", {"fields": ("is_pinned", "display_order", "is_published")}),
    )

    @admin.display(description="Published Date (BS / AD)", ordering="published_date")
    def dual_published_date(self, obj):
        return format_dual_date_label(obj.published_date)


@admin.register(NewsEvent)
class NewsEventAdmin(RevalidatingAdminMixin, admin.ModelAdmin):
    form = NewsEventAdminForm
    revalidation_tags = ["news-events", "calendar"]
    revalidation_paths = ["/", "/news-events", "/calendar"]
    list_display = (
        "title",
        "kind",
        "dual_event_date",
        "cover_preview",
        "is_featured",
        "display_order",
        "is_published",
    )
    list_editable = ("is_featured", "display_order", "is_published")
    list_filter = ("kind", "is_featured", "is_published")
    search_fields = ("title", "summary", "body", "location")
    prepopulated_fields = {"slug": ("title",)}
    readonly_fields = ("cover_preview",)
    fieldsets = (
        ("Content", {"fields": ("title", "slug", "kind", "summary", "body", "location")}),
        (
            "Dates (Enter AD or BS)",
            {"fields": ("event_date", "event_date_bs", "end_date", "end_date_bs")},
        ),
        ("Cover Image", {"fields": ("cover_image", "cover_image_alt", "cover_preview")}),
        ("Publishing & Ordering", {"fields": ("is_featured", "display_order", "is_published")}),
    )

    @admin.display(description="Date (BS / AD)", ordering="event_date")
    def dual_event_date(self, obj):
        return format_dual_date_label(obj.event_date)

    @admin.display(description="Preview")
    def cover_preview(self, obj):
        return image_preview_html(obj.cover_image)


@admin.register(CalendarEvent)
class CalendarEventAdmin(RevalidatingAdminMixin, admin.ModelAdmin):
    form = CalendarEventAdminForm
    revalidation_tags = ["calendar"]
    revalidation_paths = ["/", "/calendar"]
    list_display = ("title", "event_type", "dual_start_date", "is_published")
    list_editable = ("is_published",)
    list_filter = ("event_type", "is_published")
    search_fields = ("title", "description")
    fieldsets = (
        ("Event Information", {"fields": ("title", "event_type", "description")}),
        (
            "Dates (Enter AD or BS)",
            {"fields": ("start_date", "start_date_bs", "end_date", "end_date_bs")},
        ),
        ("Visibility", {"fields": ("is_published",)}),
    )

    @admin.display(description="Start Date (BS / AD)", ordering="start_date")
    def dual_start_date(self, obj):
        return format_dual_date_label(obj.start_date)

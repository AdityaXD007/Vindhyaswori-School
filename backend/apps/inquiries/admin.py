from django.contrib import admin

from apps.core.dates import format_dual_date_label

from .models import AdmissionInquiry, ContactMessage


@admin.register(AdmissionInquiry)
class AdmissionInquiryAdmin(admin.ModelAdmin):
    """Restricted to superusers and users with explicit AdmissionInquiry permissions."""

    list_display = (
        "student_name",
        "applying_grade",
        "parent_name",
        "phone",
        "status",
        "created_at",
    )
    list_filter = ("status", "applying_grade", "created_at")
    search_fields = ("student_name", "parent_name", "phone", "email")
    readonly_fields = (
        "student_name",
        "dual_date_of_birth",
        "applying_grade",
        "parent_name",
        "phone",
        "email",
        "message",
        "created_at",
        "updated_at",
    )
    fieldsets = (
        (
            "Applicant Information (Read-only)",
            {
                "fields": (
                    "student_name",
                    "dual_date_of_birth",
                    "applying_grade",
                    "parent_name",
                    "phone",
                    "email",
                    "message",
                    "created_at",
                )
            },
        ),
        ("Admissions Office Follow-up", {"fields": ("status", "staff_notes", "updated_at")}),
    )

    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return request.user.is_superuser

    @admin.display(description="Date of Birth (BS / AD)")
    def dual_date_of_birth(self, obj):
        return format_dual_date_label(obj.date_of_birth)


@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ("subject", "name", "email", "status", "created_at")
    list_filter = ("status", "created_at")
    search_fields = ("name", "email", "phone", "subject", "message")
    readonly_fields = ("name", "email", "phone", "subject", "message", "created_at", "updated_at")
    fieldsets = (
        (
            "Message Details (Read-only)",
            {"fields": ("name", "email", "phone", "subject", "message", "created_at")},
        ),
        ("Staff Follow-up", {"fields": ("status", "staff_notes", "updated_at")}),
    )

    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return request.user.is_superuser

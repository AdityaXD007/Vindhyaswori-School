from django.db import models


class StaffMember(models.Model):
    """School leadership, management committee, teaching faculty, and administrative staff."""

    class Group(models.TextChoices):
        LEADERSHIP = "leadership", "Leadership"
        MANAGEMENT_COMMITTEE = "management_committee", "Management Committee"
        FACULTY = "faculty", "Teaching Faculty"
        ADMINISTRATION = "administration", "Administrative Staff"

    full_name = models.CharField(max_length=150)
    role_title = models.CharField(
        max_length=150,
        help_text="e.g. Principal, Chairperson, Science Teacher, Accountant.",
    )
    group = models.CharField(max_length=30, choices=Group.choices, default=Group.FACULTY)
    department = models.CharField(
        max_length=120,
        blank=True,
        help_text="Optional department or subject (e.g. Mathematics, Primary Level).",
    )
    qualification = models.CharField(max_length=160, blank=True)
    photo = models.ImageField(upload_to="staff/", blank=True, null=True)
    photo_alt = models.CharField(max_length=200, blank=True)
    bio = models.TextField(blank=True)
    display_order = models.PositiveIntegerField(default=0, help_text="Lower numbers appear first.")
    is_active = models.BooleanField(default=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["group", "display_order", "full_name"]
        verbose_name = "Staff / Committee Member"
        verbose_name_plural = "Staff & Committee Members"

    def __str__(self) -> str:
        return f"{self.full_name} — {self.role_title}"

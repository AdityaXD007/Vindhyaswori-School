from pathlib import Path

from django.core.exceptions import ValidationError
from django.db import models
from django.utils import timezone

ALLOWED_ATTACHMENT_EXTENSIONS = {".pdf", ".png", ".jpg", ".jpeg", ".webp"}
MAX_ATTACHMENT_SIZE_BYTES = 10 * 1024 * 1024  # 10 MB


def validate_notice_attachment(file_obj):
    ext = Path(file_obj.name).suffix.lower()
    if ext not in ALLOWED_ATTACHMENT_EXTENSIONS:
        raise ValidationError("Only PDF and image files (PNG, JPG, WEBP) are allowed.")
    if file_obj.size > MAX_ATTACHMENT_SIZE_BYTES:
        raise ValidationError("Attachment size must be 10 MB or smaller.")


class Notice(models.Model):
    """School notices with PDF/image attachments and BS/AD dates."""

    class Category(models.TextChoices):
        GENERAL = "general", "General"
        EXAMINATION = "examination", "Examination"
        HOLIDAY = "holiday", "Holiday"
        ADMISSION = "admission", "Admission"
        EVENTS = "events", "Events"

    title = models.CharField(max_length=220)
    slug = models.SlugField(unique=True, max_length=240)
    category = models.CharField(max_length=30, choices=Category.choices, default=Category.GENERAL)
    summary = models.CharField(
        max_length=300,
        blank=True,
        help_text="Short one-line summary shown in notice lists.",
    )
    body = models.TextField(help_text="Full notice details.")
    published_date = models.DateField(
        default=timezone.localdate,
        help_text="Canonical AD date (can be entered in AD or BS in admin).",
    )
    is_pinned = models.BooleanField(
        default=False,
        help_text="Pinned notices stay at the top of the notice board.",
    )
    display_order = models.PositiveIntegerField(
        default=0,
        help_text="Lower numbers appear first among notices with the same pin status and date.",
    )
    is_published = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-is_pinned", "display_order", "-published_date", "-id"]
        verbose_name = "Notice"
        verbose_name_plural = "Notices"

    def __str__(self) -> str:
        return self.title


class NoticeAttachment(models.Model):
    """PDF or image attachment belonging to a Notice."""

    notice = models.ForeignKey(Notice, on_delete=models.CASCADE, related_name="attachments")
    title = models.CharField(
        max_length=160,
        help_text="Label shown on the download link (e.g. 'Exam Routine PDF').",
    )
    file = models.FileField(
        upload_to="notices/attachments/",
        validators=[validate_notice_attachment],
        help_text="Allowed formats: PDF, PNG, JPG, WEBP (max 10 MB).",
    )
    display_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["display_order", "id"]
        verbose_name = "Notice Attachment"
        verbose_name_plural = "Notice Attachments"

    @property
    def is_image(self) -> bool:
        return Path(self.file.name).suffix.lower() in {".png", ".jpg", ".jpeg", ".webp"}

    def __str__(self) -> str:
        return self.title


class NewsEvent(models.Model):
    """School news articles and events."""

    class Kind(models.TextChoices):
        NEWS = "news", "News"
        EVENT = "event", "Event"

    title = models.CharField(max_length=220)
    slug = models.SlugField(unique=True, max_length=240)
    kind = models.CharField(max_length=20, choices=Kind.choices, default=Kind.EVENT)
    summary = models.CharField(max_length=320, blank=True)
    body = models.TextField()
    cover_image = models.ImageField(upload_to="news_events/", blank=True, null=True)
    cover_image_alt = models.CharField(max_length=200, blank=True)
    event_date = models.DateField(
        default=timezone.localdate,
        help_text="Start/publication date (AD stored; AD or BS accepted in admin).",
    )
    end_date = models.DateField(
        blank=True,
        null=True,
        help_text="Optional end date for multi-day events.",
    )
    location = models.CharField(max_length=160, blank=True, help_text="Optional venue or location.")
    is_featured = models.BooleanField(
        default=False,
        help_text="Show in the featured events section on the home page.",
    )
    display_order = models.PositiveIntegerField(default=0)
    is_published = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["display_order", "-event_date", "-id"]
        verbose_name = "News & Event"
        verbose_name_plural = "News & Events"

    def __str__(self) -> str:
        return self.title


class CalendarEvent(models.Model):
    """Entries for the dedicated /calendar academic calendar page."""

    class EventType(models.TextChoices):
        ACADEMIC = "academic", "Academic"
        EXAM = "exam", "Examination"
        HOLIDAY = "holiday", "Holiday"
        ECA = "eca", "Sports & ECA"
        MEETING = "meeting", "Parent / Staff Meeting"

    title = models.CharField(max_length=200)
    event_type = models.CharField(
        max_length=20,
        choices=EventType.choices,
        default=EventType.ACADEMIC,
    )
    start_date = models.DateField(help_text="Start date (AD stored; AD or BS accepted in admin).")
    end_date = models.DateField(blank=True, null=True, help_text="Optional end date.")
    description = models.TextField(blank=True)
    is_published = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["start_date", "id"]
        verbose_name = "Calendar Event"
        verbose_name_plural = "Calendar Events"

    def __str__(self) -> str:
        return f"{self.title} ({self.start_date})"

from django.db import models


class AdmissionInquiry(models.Model):
    """Student admission inquiries submitted via the website. Access is restricted."""

    class Status(models.TextChoices):
        NEW = "new", "New"
        CONTACTED = "contacted", "Contacted"
        ARCHIVED = "archived", "Archived"

    student_name = models.CharField(max_length=150)
    date_of_birth = models.DateField(help_text="Student date of birth (AD).")
    applying_grade = models.CharField(max_length=80)
    parent_name = models.CharField(max_length=150, verbose_name="Parent / Guardian Name")
    phone = models.CharField(max_length=40)
    email = models.EmailField(blank=True)
    message = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.NEW)
    staff_notes = models.TextField(blank=True, help_text="Internal follow-up notes.")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Admission Inquiry"
        verbose_name_plural = "Admission Inquiries"

    def __str__(self) -> str:
        return f"{self.student_name} ({self.applying_grade})"


class ContactMessage(models.Model):
    """General contact messages submitted via the website."""

    class Status(models.TextChoices):
        NEW = "new", "New"
        REPLIED = "replied", "Replied"
        ARCHIVED = "archived", "Archived"

    name = models.CharField(max_length=150)
    email = models.EmailField()
    phone = models.CharField(max_length=40, blank=True)
    subject = models.CharField(max_length=200)
    message = models.TextField()
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.NEW)
    staff_notes = models.TextField(blank=True, help_text="Internal follow-up notes.")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Contact Message"
        verbose_name_plural = "Contact Messages"

    def __str__(self) -> str:
        return f"{self.subject} — {self.name}"

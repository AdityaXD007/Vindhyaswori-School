from django.db import models


class AcademicLevel(models.Model):
    """Academic levels offered by the school (e.g. Primary, Basic, Secondary)."""

    name = models.CharField(
        max_length=120, help_text="e.g. Primary Level, Basic Level, Secondary Level"
    )
    slug = models.SlugField(unique=True)
    grade_range = models.CharField(
        max_length=80,
        blank=True,
        help_text="e.g. '[GRADES OFFERED, e.g. Grades 1–5]'",
    )
    summary = models.TextField(help_text="Short overview displayed on cards and page intro.")
    curriculum_details = models.TextField(
        blank=True,
        help_text="Detailed subjects, teaching approach, and learning outcomes.",
    )
    image = models.ImageField(upload_to="academics/", blank=True, null=True)
    image_alt = models.CharField(max_length=200, blank=True)
    display_order = models.PositiveIntegerField(default=0, help_text="Lower numbers appear first.")
    is_active = models.BooleanField(default=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["display_order", "id"]
        verbose_name = "Academic Level"
        verbose_name_plural = "Academic Levels"

    def __str__(self) -> str:
        return self.name


class ExtracurricularActivity(models.Model):
    """Extracurricular activities (ECA), clubs, and sports."""

    class Category(models.TextChoices):
        SPORTS = "sports", "Sports & Athletics"
        ARTS = "arts", "Arts, Music & Culture"
        CLUBS = "clubs", "Academic & Science Clubs"
        COMMUNITY = "community", "Community & Leadership"

    title = models.CharField(max_length=150)
    category = models.CharField(max_length=30, choices=Category.choices, default=Category.CLUBS)
    description = models.TextField()
    image = models.ImageField(upload_to="eca/", blank=True, null=True)
    image_alt = models.CharField(max_length=200, blank=True)
    display_order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["display_order", "id"]
        verbose_name = "Extracurricular Activity"
        verbose_name_plural = "Extracurricular Activities"

    def __str__(self) -> str:
        return self.title


class Facility(models.Model):
    """Campus facilities (Library, Science Lab, Computer Lab, Sports, etc.)."""

    title = models.CharField(max_length=150)
    slug = models.SlugField(unique=True)
    description = models.TextField()
    image = models.ImageField(upload_to="facilities/", blank=True, null=True)
    image_alt = models.CharField(max_length=200, blank=True)
    display_order = models.PositiveIntegerField(default=0, help_text="Lower numbers appear first.")
    is_active = models.BooleanField(default=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["display_order", "id"]
        verbose_name = "Facility"
        verbose_name_plural = "Facilities"

    def __str__(self) -> str:
        return self.title

from django.db import models


class GalleryAlbum(models.Model):
    """Photo albums shown on the Gallery page."""

    class Category(models.TextChoices):
        LEARNING = "learning", "Learning"
        ACTIVITIES = "activities", "Activities"
        CAMPUS = "campus", "Campus"
        EVENTS = "events", "Events"
        SPORTS = "sports", "Sports"

    title = models.CharField(max_length=200)
    slug = models.SlugField(unique=True, max_length=220)
    category = models.CharField(
        max_length=30, choices=Category.choices, default=Category.ACTIVITIES
    )
    description = models.TextField(blank=True)
    cover_image = models.ImageField(upload_to="gallery/covers/", blank=True, null=True)
    cover_image_alt = models.CharField(max_length=200, blank=True)
    event_date = models.DateField(
        blank=True,
        null=True,
        help_text="Optional album date (AD stored; AD or BS accepted in admin).",
    )
    display_order = models.PositiveIntegerField(default=0, help_text="Lower numbers appear first.")
    is_published = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["display_order", "-event_date", "-id"]
        verbose_name = "Gallery Album"
        verbose_name_plural = "Gallery Albums"

    def __str__(self) -> str:
        return self.title


class GalleryPhoto(models.Model):
    """Individual photograph inside a GalleryAlbum."""

    album = models.ForeignKey(GalleryAlbum, on_delete=models.CASCADE, related_name="photos")
    image = models.ImageField(upload_to="gallery/photos/")
    alt_text = models.CharField(
        max_length=200,
        help_text="Describe what is in the photo (required for accessibility).",
    )
    caption = models.CharField(max_length=250, blank=True)
    display_order = models.PositiveIntegerField(default=0)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["display_order", "id"]
        verbose_name = "Gallery Photo"
        verbose_name_plural = "Gallery Photos"

    def __str__(self) -> str:
        return self.caption or self.alt_text

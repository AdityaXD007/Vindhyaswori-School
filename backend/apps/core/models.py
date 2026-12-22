from django.db import models


class SiteSettings(models.Model):
    """Singleton site-wide school settings editable by staff."""

    school_name = models.CharField(
        max_length=200,
        default="Vindhyaswori Adarsha Boarding School",
        help_text="Official full name of the school.",
    )
    tagline = models.CharField(
        max_length=200,
        default="Learning today, leading tomorrow",
        blank=True,
        help_text="Short motto shown under the school name.",
    )
    logo = models.ImageField(
        upload_to="site/",
        blank=True,
        null=True,
        help_text="Official school crest/logo (transparent PNG or SVG recommended).",
    )
    logo_alt = models.CharField(
        max_length=200,
        default="Vindhyaswori Adarsha Boarding School crest",
        blank=True,
    )
    address = models.CharField(
        max_length=255,
        default="[SCHOOL ADDRESS], Pokhara, Kaski, Nepal",
        help_text="Full street/ward address shown in header, footer, and contact page.",
    )
    phone_primary = models.CharField(
        max_length=50,
        default="[OFFICIAL PHONE NUMBER]",
        blank=True,
        help_text="Primary school office phone number.",
    )
    phone_secondary = models.CharField(
        max_length=50,
        blank=True,
        help_text="Optional secondary phone number.",
    )
    email = models.EmailField(
        blank=True,
        help_text="Official school email address.",
    )
    office_hours = models.CharField(
        max_length=150,
        default="[OFFICE HOURS, e.g. Sun–Fri, 9:00 AM – 4:00 PM]",
        blank=True,
    )
    map_embed_url = models.URLField(
        max_length=500,
        blank=True,
        default="https://www.google.com/maps?q=Vindhyaswori+Adarsha+Boarding+School,+Pokhara,+Nepal&output=embed",
        help_text="Google Maps embed URL for the Contact page.",
    )
    facebook_url = models.URLField(blank=True)
    youtube_url = models.URLField(blank=True)
    instagram_url = models.URLField(blank=True)
    admission_banner_active = models.BooleanField(
        default=True,
        help_text="Show the admission call-to-action banner on the home page.",
    )
    admission_banner_text = models.CharField(
        max_length=255,
        default="Admissions enquiries are open for the upcoming academic session.",
        blank=True,
    )
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Site Settings"
        verbose_name_plural = "Site Settings"

    def save(self, *args, **kwargs):
        self.pk = 1
        super().save(*args, **kwargs)

    @classmethod
    def get_solo(cls) -> "SiteSettings":
        obj, _ = cls.objects.get_or_create(pk=1)
        return obj

    def __str__(self) -> str:
        return self.school_name


class HeroSlide(models.Model):
    """Home page hero banner slides."""

    eyebrow = models.CharField(
        max_length=100,
        blank=True,
        help_text="Small gold label above the headline (e.g. 'Welcome to our school').",
    )
    title = models.CharField(
        max_length=160,
        help_text="Main hero headline.",
    )
    subtitle = models.TextField(
        blank=True,
        help_text="Short supporting sentence below the headline.",
    )
    image = models.ImageField(
        upload_to="hero/",
        blank=True,
        null=True,
        help_text="Wide landscape photo (recommended at least 1600×900px).",
    )
    image_alt = models.CharField(
        max_length=200,
        help_text="Short description of the image for screen readers and SEO.",
    )
    primary_cta_label = models.CharField(max_length=60, blank=True, default="Explore Our School")
    primary_cta_url = models.CharField(max_length=200, blank=True, default="/about")
    secondary_cta_label = models.CharField(max_length=60, blank=True)
    secondary_cta_url = models.CharField(max_length=200, blank=True)
    display_order = models.PositiveIntegerField(
        default=0,
        help_text="Lower numbers appear first.",
    )
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["display_order", "id"]
        verbose_name = "Hero Slide"
        verbose_name_plural = "Hero Slides"

    def __str__(self) -> str:
        return self.title


class PageContent(models.Model):
    """Editable page text blocks (About history, mission, principal's message, admissions, etc.)."""

    class SectionKey(models.TextChoices):
        HOME_INTRO = "home_intro", "Home — Welcome Introduction"
        ABOUT_INTRO = "about_intro", "About — School Introduction"
        ABOUT_HISTORY = "about_history", "About — Our History"
        ABOUT_VISION = "about_vision", "About — Vision"
        ABOUT_MISSION = "about_mission", "About — Mission"
        ABOUT_VALUES = "about_values", "About — Core Values"
        ABOUT_PRINCIPAL = "about_principal_message", "About — Principal's Message"
        ACADEMICS_INTRO = "academics_intro", "Academics — Curriculum Overview"
        ADMISSIONS_PROCESS = "admissions_process", "Admissions — Admission Process"
        ADMISSIONS_REQUIREMENTS = "admissions_requirements", "Admissions — Requirements & Documents"

    section_key = models.CharField(
        max_length=60,
        choices=SectionKey.choices,
        unique=True,
        help_text="Which section of the website this text appears in.",
    )
    eyebrow = models.CharField(max_length=100, blank=True)
    title = models.CharField(max_length=200)
    body = models.TextField(
        help_text="Main text content. Separate paragraphs with a blank line.",
    )
    image = models.ImageField(
        upload_to="pages/",
        blank=True,
        null=True,
        help_text="Optional section photograph (e.g. campus photo or principal portrait).",
    )
    image_alt = models.CharField(max_length=200, blank=True)
    attribution = models.CharField(
        max_length=200,
        blank=True,
        help_text="Optional signature or caption (e.g. '[PRINCIPAL NAME], Principal').",
    )
    display_order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["display_order", "section_key"]
        verbose_name = "Page Text Section"
        verbose_name_plural = "Page Text Sections"

    def __str__(self) -> str:
        return f"{self.get_section_key_display()} — {self.title}"

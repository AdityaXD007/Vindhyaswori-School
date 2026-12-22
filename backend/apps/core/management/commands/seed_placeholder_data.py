import datetime

from django.core.management.base import BaseCommand

from apps.academics.models import AcademicLevel, ExtracurricularActivity, Facility
from apps.accounts.roles import sync_admin_groups
from apps.core.models import HeroSlide, PageContent, SiteSettings
from apps.gallery.models import GalleryAlbum
from apps.people.models import StaffMember
from apps.publications.models import CalendarEvent, NewsEvent, Notice


class Command(BaseCommand):
    help = "Populate clearly marked placeholder content (no invented school facts) and sync roles."

    def handle(self, *args, **options):
        sync_admin_groups()
        SiteSettings.get_solo()

        HeroSlide.objects.get_or_create(
            title="Inspiring Minds. Building Futures.",
            defaults={
                "eyebrow": "Welcome to our school",
                "subtitle": (
                    "A welcoming learning community in Pokhara dedicated to knowledge, "
                    "character, and lifelong learning."
                ),
                "image_alt": "[HERO CAMPUS PHOTOGRAPH]",
                "primary_cta_label": "Explore Our School",
                "primary_cta_url": "/about",
                "secondary_cta_label": "Admission Enquiry",
                "secondary_cta_url": "/admissions",
                "display_order": 1,
                "is_active": True,
            },
        )

        sections = [
            (
                PageContent.SectionKey.HOME_INTRO,
                "A place to grow",
                "Welcome to Vindhyaswori Adarsha Boarding School",
                (
                    "[SCHOOL INTRODUCTION PARAGRAPH — confirm official school overview "
                    "with administration.]"
                ),
                "",
            ),
            (
                PageContent.SectionKey.ABOUT_INTRO,
                "Introduction",
                "A Community for Learning and Growth",
                (
                    "[VERIFIED SCHOOL INTRODUCTION — confirm founding details and "
                    "affiliation with the school office.]"
                ),
                "",
            ),
            (
                PageContent.SectionKey.ABOUT_HISTORY,
                "Our Journey",
                "Our History",
                "[SCHOOL HISTORY — add verified founding year (BS & AD) and key milestones.]",
                "",
            ),
            (
                PageContent.SectionKey.ABOUT_VISION,
                "Guiding Principle",
                "Our Vision",
                "[OFFICIAL VISION STATEMENT — confirm with school administration.]",
                "",
            ),
            (
                PageContent.SectionKey.ABOUT_MISSION,
                "Guiding Principle",
                "Our Mission",
                "[OFFICIAL MISSION STATEMENT — confirm with school administration.]",
                "",
            ),
            (
                PageContent.SectionKey.ABOUT_VALUES,
                "Guiding Principle",
                "Core Values",
                "[CORE VALUES — e.g. Respect, integrity, responsibility, creativity, teamwork.]",
                "",
            ),
            (
                PageContent.SectionKey.ABOUT_PRINCIPAL,
                "Leadership",
                "Principal's Message",
                (
                    "[PRINCIPAL'S OFFICIAL MESSAGE — replace with approved message "
                    "from the Principal.]"
                ),
                "[PRINCIPAL NAME], Principal",
            ),
            (
                PageContent.SectionKey.ACADEMICS_INTRO,
                "Curriculum",
                "Learning at Every Stage",
                "[CURRICULUM OVERVIEW — confirm official curriculum and grades offered.]",
                "",
            ),
            (
                PageContent.SectionKey.ADMISSIONS_PROCESS,
                "How to Apply",
                "Admission Process",
                (
                    "[ADMISSION PROCESS STEPS — confirm inquiry, interaction/assessment, "
                    "and enrollment dates.]"
                ),
                "",
            ),
            (
                PageContent.SectionKey.ADMISSIONS_REQUIREMENTS,
                "Documents & Eligibility",
                "Admission Requirements",
                (
                    "[REQUIRED DOCUMENTS — confirm birth certificate, transfer certificate, "
                    "photos, and age criteria.]"
                ),
                "",
            ),
        ]
        for idx, (key, eyebrow, title, body, attribution) in enumerate(sections, start=1):
            PageContent.objects.get_or_create(
                section_key=key,
                defaults={
                    "eyebrow": eyebrow,
                    "title": title,
                    "body": body,
                    "attribution": attribution,
                    "display_order": idx,
                    "is_active": True,
                },
            )

        for idx, (name, slug, grades, summary) in enumerate(
            [
                (
                    "Primary Level",
                    "primary-level",
                    "[CONFIRM GRADES]",
                    "Foundational literacy, numeracy, curiosity, and social learning.",
                ),
                (
                    "Basic Level",
                    "basic-level",
                    "[CONFIRM GRADES]",
                    (
                        "Developing subject knowledge, practical skills, and independent "
                        "learning habits."
                    ),
                ),
                (
                    "Secondary Level",
                    "secondary-level",
                    "[CONFIRM GRADES]",
                    (
                        "Strengthening academic understanding and preparing learners for "
                        "further education."
                    ),
                ),
            ],
            start=1,
        ):
            AcademicLevel.objects.get_or_create(
                slug=slug,
                defaults={
                    "name": name,
                    "grade_range": grades,
                    "summary": summary,
                    "curriculum_details": (
                        "[CONFIRM SUBJECTS AND CURRICULUM DETAILS WITH SCHOOL OFFICE]"
                    ),
                    "display_order": idx,
                },
            )

        ExtracurricularActivity.objects.get_or_create(
            title="[ECA ACTIVITY PLACEHOLDER — e.g. Sports & Athletics]",
            defaults={
                "category": ExtracurricularActivity.Category.SPORTS,
                "description": "[CONFIRM EXTRACURRICULAR ACTIVITIES OFFERED BY THE SCHOOL]",
                "display_order": 1,
            },
        )

        for idx, (title, slug, desc) in enumerate(
            [
                (
                    "Library",
                    "library",
                    "[CONFIRM LIBRARY DETAILS — reading, reference, and independent study space.]",
                ),
                (
                    "Science Laboratory",
                    "science-laboratory",
                    "[CONFIRM SCIENCE LAB DETAILS — hands-on experiments and inquiry.]",
                ),
                (
                    "Computer Lab",
                    "computer-lab",
                    "[CONFIRM COMPUTER LAB DETAILS — digital literacy and practical computing.]",
                ),
            ],
            start=1,
        ):
            Facility.objects.get_or_create(
                slug=slug,
                defaults={"title": title, "description": desc, "display_order": idx},
            )

        Notice.objects.get_or_create(
            slug="new-academic-session-placeholder",
            defaults={
                "title": "[SAMPLE NOTICE] Welcome to the New Academic Session",
                "category": Notice.Category.GENERAL,
                "summary": "Placeholder notice — replace with verified school announcement.",
                "body": "[REPLACE WITH OFFICIAL NOTICE TEXT AND ATTACHMENTS]",
                "published_date": datetime.date(2026, 4, 14),
                "is_pinned": True,
                "display_order": 1,
            },
        )

        NewsEvent.objects.get_or_create(
            slug="annual-sports-day-placeholder",
            defaults={
                "title": "[SAMPLE EVENT] Annual Sports & Cultural Programme",
                "kind": NewsEvent.Kind.EVENT,
                "summary": "Placeholder event — confirm official date and details with the school.",
                "body": "[REPLACE WITH OFFICIAL EVENT DETAILS]",
                "event_date": datetime.date(2026, 5, 1),
                "location": "[SCHOOL CAMPUS, POKHARA]",
                "is_featured": True,
                "display_order": 1,
            },
        )

        CalendarEvent.objects.get_or_create(
            title="[SAMPLE] New Academic Session Begins",
            start_date=datetime.date(2026, 4, 14),
            defaults={
                "event_type": CalendarEvent.EventType.ACADEMIC,
                "description": (
                    "Placeholder calendar entry — confirm official dates with the school."
                ),
            },
        )

        StaffMember.objects.get_or_create(
            full_name="[PRINCIPAL NAME]",
            defaults={
                "role_title": "Principal",
                "group": StaffMember.Group.LEADERSHIP,
                "qualification": "[QUALIFICATION]",
                "bio": "[PRINCIPAL BIO PLACEHOLDER]",
                "display_order": 1,
            },
        )
        StaffMember.objects.get_or_create(
            full_name="[CHAIRPERSON NAME]",
            defaults={
                "role_title": "Chairperson",
                "group": StaffMember.Group.MANAGEMENT_COMMITTEE,
                "display_order": 1,
            },
        )

        GalleryAlbum.objects.get_or_create(
            slug="campus-life-placeholder",
            defaults={
                "title": "[SAMPLE ALBUM] Campus & Student Activities",
                "category": GalleryAlbum.Category.ACTIVITIES,
                "description": "Replace with approved school photographs.",
                "event_date": datetime.date(2026, 4, 14),
                "display_order": 1,
            },
        )

        self.stdout.write(self.style.SUCCESS("Placeholder data and admin roles ready."))

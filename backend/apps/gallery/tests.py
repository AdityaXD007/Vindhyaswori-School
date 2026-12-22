import datetime

import pytest
from django.urls import reverse

from apps.academics.models import AcademicLevel, ExtracurricularActivity, Facility
from apps.gallery.models import GalleryAlbum
from apps.people.models import StaffMember


@pytest.mark.django_db
def test_academics_facilities_staff_and_gallery_apis(client):
    AcademicLevel.objects.create(name="Primary Level", slug="primary", summary="Grades 1–5")
    ExtracurricularActivity.objects.create(title="Football", description="School team")
    Facility.objects.create(title="Library", slug="library", description="Reading room")
    StaffMember.objects.create(
        full_name="[PRINCIPAL NAME]",
        role_title="Principal",
        group=StaffMember.Group.LEADERSHIP,
    )
    album = GalleryAlbum.objects.create(
        title="Annual Day",
        slug="annual-day",
        category=GalleryAlbum.Category.EVENTS,
        event_date=datetime.date(2026, 4, 14),
    )

    assert len(client.get(reverse("api-academic-levels")).json()) == 1
    assert len(client.get(reverse("api-academic-activities")).json()) == 1
    assert len(client.get(reverse("api-facilities")).json()) == 1

    staff_resp = client.get(reverse("api-staff-list"), {"group": "leadership"})
    assert staff_resp.status_code == 200
    assert len(staff_resp.json()) == 1

    gallery_list = client.get(reverse("api-gallery-list"), {"category": "events"})
    assert gallery_list.status_code == 200
    assert gallery_list.json()[0]["event_date"]["bs"] == "2083-01-01"

    gallery_detail = client.get(reverse("api-gallery-detail", kwargs={"slug": album.slug}))
    assert gallery_detail.status_code == 200
    assert gallery_detail.json()["slug"] == "annual-day"

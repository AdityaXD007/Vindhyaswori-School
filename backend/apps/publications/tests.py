import datetime

import pytest
from django.core.exceptions import ValidationError
from django.core.files.uploadedfile import SimpleUploadedFile
from django.urls import reverse

from apps.publications.models import (
    CalendarEvent,
    NewsEvent,
    Notice,
    NoticeAttachment,
    validate_notice_attachment,
)


@pytest.mark.django_db
def test_notices_list_and_detail_with_dual_dates_and_attachments(client):
    notice = Notice.objects.create(
        title="First Terminal Exam Routine",
        slug="first-terminal-exam-routine",
        category=Notice.Category.EXAMINATION,
        summary="Exam schedule published",
        body="Please review the attached PDF.",
        published_date=datetime.date(2026, 4, 14),
        is_pinned=True,
        is_published=True,
    )
    Notice.objects.create(
        title="Draft Notice",
        slug="draft-notice",
        category=Notice.Category.GENERAL,
        body="Hidden",
        is_published=False,
    )
    NoticeAttachment.objects.create(
        notice=notice,
        title="Routine PDF",
        file=SimpleUploadedFile("routine.pdf", b"%PDF-1.4 sample", content_type="application/pdf"),
    )

    list_resp = client.get(
        reverse("api-notice-list"), {"category": "examination", "search": "Exam"}
    )
    assert list_resp.status_code == 200
    data = list_resp.json()
    assert data["count"] == 1
    assert data["results"][0]["published_date"]["bs"] == "2083-01-01"
    assert data["results"][0]["published_date"]["ad"] == "2026-04-14"
    assert data["results"][0]["attachment_count"] == 1

    detail_resp = client.get(reverse("api-notice-detail", kwargs={"slug": notice.slug}))
    assert detail_resp.status_code == 200
    detail = detail_resp.json()
    assert len(detail["attachments"]) == 1
    assert detail["attachments"][0]["title"] == "Routine PDF"
    assert detail["attachments"][0]["is_image"] is False


def test_notice_attachment_rejects_disallowed_file_types():
    bad_file = SimpleUploadedFile("script.exe", b"MZ", content_type="application/octet-stream")
    with pytest.raises(ValidationError):
        validate_notice_attachment(bad_file)


@pytest.mark.django_db
def test_news_events_and_calendar_endpoints(client):
    NewsEvent.objects.create(
        title="Sports Day",
        slug="sports-day",
        kind=NewsEvent.Kind.EVENT,
        body="Annual sports",
        event_date=datetime.date(2026, 5, 1),
        is_featured=True,
        is_published=True,
    )
    CalendarEvent.objects.create(
        title="New Year Holiday",
        event_type=CalendarEvent.EventType.HOLIDAY,
        start_date=datetime.date(2026, 4, 14),
        is_published=True,
    )

    events_resp = client.get(reverse("api-news-event-list"), {"kind": "event", "featured": "true"})
    assert events_resp.status_code == 200
    assert events_resp.json()["count"] == 1

    cal_resp = client.get(reverse("api-calendar-list"), {"year": "2026", "month": "4"})
    assert cal_resp.status_code == 200
    cal_items = cal_resp.json()
    assert len(cal_items) == 1
    assert cal_items[0]["start_date"]["bs"] == "2083-01-01"

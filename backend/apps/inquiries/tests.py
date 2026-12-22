import time

import pytest
from django.core.cache import cache
from django.urls import reverse

from apps.inquiries.models import AdmissionInquiry, ContactMessage


@pytest.fixture(autouse=True)
def clear_throttle_cache():
    cache.clear()
    yield
    cache.clear()


@pytest.mark.django_db
def test_admission_inquiry_validation_spam_protection_and_throttling(client):
    url = reverse("api-admission-inquiry")

    # Public GET is not allowed (inquiries are private)
    assert client.get(url).status_code == 405

    valid_payload = {
        "student_name": "Aarav Gurung",
        "date_of_birth": "2016-05-10",
        "applying_grade": "Grade 5",
        "parent_name": "Sita Gurung",
        "phone": "+977-9800000000",
        "email": "parent@example.com",
        "message": "Requesting admission information.",
        "website": "",
        "form_started_at": time.time() - 5,
    }

    # Honeypot filled -> rejected
    spam_resp = client.post(
        url, {**valid_payload, "website": "https://spam.example"}, content_type="application/json"
    )
    assert spam_resp.status_code == 400
    assert AdmissionInquiry.objects.count() == 0

    # Submitted too fast -> rejected
    fast_resp = client.post(
        url, {**valid_payload, "form_started_at": time.time()}, content_type="application/json"
    )
    assert fast_resp.status_code == 400

    # Invalid future DOB -> rejected
    future_dob = client.post(
        url, {**valid_payload, "date_of_birth": "2099-01-01"}, content_type="application/json"
    )
    assert future_dob.status_code == 400

    # Valid submission -> 201 Created
    cache.clear()
    ok_resp = client.post(url, valid_payload, content_type="application/json")
    assert ok_resp.status_code == 201
    assert AdmissionInquiry.objects.count() == 1

    # Exceeding 5/hour rate limit -> 429 Too Many Requests
    for _ in range(4):
        assert client.post(url, valid_payload, content_type="application/json").status_code == 201
    throttled = client.post(url, valid_payload, content_type="application/json")
    assert throttled.status_code == 429


@pytest.mark.django_db
def test_contact_message_submission_and_spam_protection(client):
    url = reverse("api-contact-message")
    assert client.get(url).status_code == 405

    payload = {
        "name": "Bikash Thapa",
        "email": "bikash@example.com",
        "phone": "061-000000",
        "subject": "Office hours",
        "message": "When is the office open?",
        "website": "",
        "form_started_at": time.time() - 4,
    }

    spam = client.post(url, {**payload, "website": "bot"}, content_type="application/json")
    assert spam.status_code == 400

    cache.clear()
    ok = client.post(url, payload, content_type="application/json")
    assert ok.status_code == 201
    assert ContactMessage.objects.count() == 1

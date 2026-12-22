import datetime

import pytest
from django.contrib.auth import get_user_model
from django.urls import reverse

from apps.accounts.roles import (
    ADMISSIONS_MANAGER_GROUP,
    SCHOOL_STAFF_GROUP,
    sync_admin_groups,
)
from apps.core.models import PageContent, SiteSettings
from apps.inquiries.models import AdmissionInquiry, ContactMessage
from apps.publications.models import Notice

User = get_user_model()


@pytest.fixture
def admin_groups(db):
    return sync_admin_groups()


@pytest.fixture
def school_staff_user(admin_groups):
    user = User.objects.create_user(
        username="staff_editor",
        password="StrongPassword123!",
        is_staff=True,
    )
    user.groups.add(admin_groups[SCHOOL_STAFF_GROUP])
    return user


@pytest.fixture
def admissions_manager_user(admin_groups):
    user = User.objects.create_user(
        username="admissions_officer",
        password="StrongPassword123!",
        is_staff=True,
    )
    user.groups.add(admin_groups[ADMISSIONS_MANAGER_GROUP])
    return user


@pytest.fixture
def superuser(db):
    return User.objects.create_superuser(
        username="admin_super",
        email="admin@example.com",
        password="StrongPassword123!",
    )


@pytest.mark.django_db
def test_school_staff_can_manage_allowed_content(client, school_staff_user):
    client.force_login(school_staff_user)
    SiteSettings.get_solo()
    contact = ContactMessage.objects.create(
        name="Parent",
        email="parent@example.com",
        subject="Bus route",
        message="Question about routes",
    )

    allowed_urls = [
        reverse("admin:publications_notice_changelist"),
        reverse("admin:publications_notice_add"),
        reverse("admin:publications_newsevent_changelist"),
        reverse("admin:publications_calendarevent_changelist"),
        reverse("admin:gallery_galleryalbum_changelist"),
        reverse("admin:people_staffmember_changelist"),
        reverse("admin:academics_facility_changelist"),
        reverse("admin:core_sitesettings_changelist"),
        reverse("admin:core_heroslide_changelist"),
        reverse("admin:core_pagecontent_changelist"),
        reverse("admin:inquiries_contactmessage_changelist"),
        reverse("admin:inquiries_contactmessage_change", args=[contact.pk]),
    ]
    for url in allowed_urls:
        response = client.get(url)
        assert response.status_code == 200, f"Expected 200 for {url}, got {response.status_code}"

    # Can create a notice via admin
    create_resp = client.post(
        reverse("admin:publications_notice_add"),
        {
            "title": "Staff Created Notice",
            "slug": "staff-created-notice",
            "category": Notice.Category.GENERAL,
            "summary": "Summary",
            "body": "Body",
            "published_date": "",
            "published_date_bs": "2083-01-01",
            "display_order": 0,
            "is_published": "on",
            "attachments-TOTAL_FORMS": "0",
            "attachments-INITIAL_FORMS": "0",
            "attachments-MIN_NUM_FORMS": "0",
            "attachments-MAX_NUM_FORMS": "1000",
        },
    )
    assert create_resp.status_code == 302
    assert Notice.objects.filter(slug="staff-created-notice").exists()


@pytest.mark.django_db
def test_school_staff_cannot_access_restricted_models_or_actions(client, school_staff_user):
    client.force_login(school_staff_user)

    inquiry = AdmissionInquiry.objects.create(
        student_name="Test Student",
        date_of_birth=datetime.date(2016, 5, 10),
        applying_grade="Grade 5",
        parent_name="Test Parent",
        phone="9800000000",
    )
    contact = ContactMessage.objects.create(
        name="Parent",
        email="parent@example.com",
        subject="General",
        message="Hello",
    )
    page = PageContent.objects.create(
        section_key=PageContent.SectionKey.HOME_INTRO,
        title="Welcome",
        body="Intro",
    )

    forbidden_urls = [
        # Admission inquiries are completely restricted
        reverse("admin:inquiries_admissioninquiry_changelist"),
        reverse("admin:inquiries_admissioninquiry_change", args=[inquiry.pk]),
        reverse("admin:inquiries_admissioninquiry_delete", args=[inquiry.pk]),
        # User & group administration is off-limits
        reverse("admin:accounts_user_changelist"),
        reverse("admin:accounts_user_add"),
        reverse("admin:auth_group_changelist"),
        reverse("admin:auth_group_add"),
        # Cannot delete contact messages or page sections
        reverse("admin:inquiries_contactmessage_delete", args=[contact.pk]),
        reverse("admin:core_pagecontent_delete", args=[page.pk]),
    ]
    for url in forbidden_urls:
        response = client.get(url)
        assert response.status_code == 403, f"Expected 403 for {url}, got {response.status_code}"


@pytest.mark.django_db
def test_admissions_manager_and_superuser_admission_inquiry_access(
    client, admissions_manager_user, superuser
):
    inquiry = AdmissionInquiry.objects.create(
        student_name="Test Student",
        date_of_birth=datetime.date(2016, 5, 10),
        applying_grade="Grade 5",
        parent_name="Test Parent",
        phone="9800000000",
    )

    client.force_login(admissions_manager_user)
    assert client.get(reverse("admin:inquiries_admissioninquiry_changelist")).status_code == 200
    assert (
        client.get(
            reverse("admin:inquiries_admissioninquiry_change", args=[inquiry.pk])
        ).status_code
        == 200
    )
    # Admissions manager still cannot delete inquiries or manage users
    assert (
        client.get(
            reverse("admin:inquiries_admissioninquiry_delete", args=[inquiry.pk])
        ).status_code
        == 403
    )
    assert client.get(reverse("admin:accounts_user_changelist")).status_code == 403

    client.force_login(superuser)
    assert client.get(reverse("admin:inquiries_admissioninquiry_changelist")).status_code == 200
    assert client.get(reverse("admin:accounts_user_changelist")).status_code == 200

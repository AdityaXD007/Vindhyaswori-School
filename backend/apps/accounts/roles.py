"""Admin permission group definitions and synchronization helpers."""

from __future__ import annotations

from django.contrib.auth.models import Group, Permission

SCHOOL_STAFF_GROUP = "School staff"
ADMISSIONS_MANAGER_GROUP = "Admissions manager"

# (app_label, codename) pairs granted to the limited-permission "School staff" group.
# Deliberately excludes:
# - inquiries.AdmissionInquiry (restricted)
# - accounts.User / auth.Group / auth.Permission (admin-only)
SCHOOL_STAFF_PERMISSIONS: list[tuple[str, str]] = [
    # Core site & page content
    ("core", "view_sitesettings"),
    ("core", "change_sitesettings"),
    ("core", "view_heroslide"),
    ("core", "add_heroslide"),
    ("core", "change_heroslide"),
    ("core", "delete_heroslide"),
    ("core", "view_pagecontent"),
    ("core", "add_pagecontent"),
    ("core", "change_pagecontent"),
    # Academics & facilities
    ("academics", "view_academiclevel"),
    ("academics", "add_academiclevel"),
    ("academics", "change_academiclevel"),
    ("academics", "delete_academiclevel"),
    ("academics", "view_extracurricularactivity"),
    ("academics", "add_extracurricularactivity"),
    ("academics", "change_extracurricularactivity"),
    ("academics", "delete_extracurricularactivity"),
    ("academics", "view_facility"),
    ("academics", "add_facility"),
    ("academics", "change_facility"),
    ("academics", "delete_facility"),
    # Publications (notices, news/events, calendar)
    ("publications", "view_notice"),
    ("publications", "add_notice"),
    ("publications", "change_notice"),
    ("publications", "delete_notice"),
    ("publications", "view_noticeattachment"),
    ("publications", "add_noticeattachment"),
    ("publications", "change_noticeattachment"),
    ("publications", "delete_noticeattachment"),
    ("publications", "view_newsevent"),
    ("publications", "add_newsevent"),
    ("publications", "change_newsevent"),
    ("publications", "delete_newsevent"),
    ("publications", "view_calendarevent"),
    ("publications", "add_calendarevent"),
    ("publications", "change_calendarevent"),
    ("publications", "delete_calendarevent"),
    # Faculty, staff & management committee
    ("people", "view_staffmember"),
    ("people", "add_staffmember"),
    ("people", "change_staffmember"),
    ("people", "delete_staffmember"),
    # Gallery
    ("gallery", "view_galleryalbum"),
    ("gallery", "add_galleryalbum"),
    ("gallery", "change_galleryalbum"),
    ("gallery", "delete_galleryalbum"),
    ("gallery", "view_galleryphoto"),
    ("gallery", "add_galleryphoto"),
    ("gallery", "change_galleryphoto"),
    ("gallery", "delete_galleryphoto"),
    # General contact messages (read & follow-up only; no delete)
    ("inquiries", "view_contactmessage"),
    ("inquiries", "change_contactmessage"),
]

ADMISSIONS_MANAGER_PERMISSIONS: list[tuple[str, str]] = [
    ("inquiries", "view_admissioninquiry"),
    ("inquiries", "change_admissioninquiry"),
]


def _resolve_permissions(pairs: list[tuple[str, str]]) -> list[Permission]:
    perms: list[Permission] = []
    for app_label, codename in pairs:
        perm = Permission.objects.get(content_type__app_label=app_label, codename=codename)
        perms.append(perm)
    return perms


def sync_admin_groups() -> dict[str, Group]:
    """Create or update the 'School staff' and 'Admissions manager' groups idempotently."""
    school_staff, _ = Group.objects.get_or_create(name=SCHOOL_STAFF_GROUP)
    school_staff.permissions.set(_resolve_permissions(SCHOOL_STAFF_PERMISSIONS))

    admissions_mgr, _ = Group.objects.get_or_create(name=ADMISSIONS_MANAGER_GROUP)
    admissions_mgr.permissions.set(_resolve_permissions(ADMISSIONS_MANAGER_PERMISSIONS))

    return {
        SCHOOL_STAFF_GROUP: school_staff,
        ADMISSIONS_MANAGER_GROUP: admissions_mgr,
    }

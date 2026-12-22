import datetime

import pytest
from django.urls import reverse

from apps.core.dates import format_dual_date, parse_bs_date
from apps.core.models import HeroSlide, PageContent, SiteSettings
from apps.publications.admin import NoticeAdminForm
from apps.publications.models import Notice


def test_bs_ad_date_conversion_and_formatting():
    ad = parse_bs_date("2083-01-01")
    assert ad == datetime.date(2026, 4, 14)

    dual = format_dual_date(ad)
    assert dual == {
        "ad": "2026-04-14",
        "ad_formatted": "Apr 14, 2026",
        "bs": "2083-01-01",
        "bs_formatted": "2083 Baisakh 1",
    }

    with pytest.raises(ValueError):
        parse_bs_date("14-04-2026")
    with pytest.raises(ValueError):
        parse_bs_date("2083-13-01")


@pytest.mark.django_db
def test_admin_form_accepts_bs_only_and_stores_ad():
    form = NoticeAdminForm(
        data={
            "title": "BS Entry Notice",
            "slug": "bs-entry-notice",
            "category": Notice.Category.GENERAL,
            "summary": "Summary",
            "body": "Body text",
            "published_date": "",
            "published_date_bs": "2083-01-01",
            "display_order": 0,
            "is_published": True,
        }
    )
    assert form.is_valid(), form.errors
    notice = form.save()
    assert notice.published_date == datetime.date(2026, 4, 14)

    # Opening the edit form prefills the BS field from the stored AD date
    edit_form = NoticeAdminForm(instance=notice)
    assert edit_form.fields["published_date_bs"].initial == "2083-01-01"


@pytest.mark.django_db
def test_admin_form_accepts_ad_only_and_rejects_conflicts_or_empty():
    ad_form = NoticeAdminForm(
        data={
            "title": "AD Entry Notice",
            "slug": "ad-entry-notice",
            "category": Notice.Category.GENERAL,
            "body": "Body text",
            "published_date": "2026-04-14",
            "published_date_bs": "",
            "display_order": 0,
            "is_published": True,
        }
    )
    assert ad_form.is_valid(), ad_form.errors
    assert ad_form.cleaned_data["published_date"] == datetime.date(2026, 4, 14)

    conflict_form = NoticeAdminForm(
        data={
            "title": "Conflict Notice",
            "slug": "conflict-notice",
            "category": Notice.Category.GENERAL,
            "body": "Body text",
            "published_date": "2026-04-14",
            "published_date_bs": "2083-01-05",
            "display_order": 0,
            "is_published": True,
        }
    )
    assert not conflict_form.is_valid()
    assert "published_date_bs" in conflict_form.errors

    empty_form = NoticeAdminForm(
        data={
            "title": "Empty Date Notice",
            "slug": "empty-date-notice",
            "category": Notice.Category.GENERAL,
            "body": "Body text",
            "published_date": "",
            "published_date_bs": "",
            "display_order": 0,
            "is_published": True,
        }
    )
    assert not empty_form.is_valid()
    assert "published_date" in empty_form.errors


@pytest.mark.django_db
def test_site_bundle_api(client):
    SiteSettings.get_solo()
    HeroSlide.objects.create(title="Active Slide", image_alt="Campus", is_active=True)
    HeroSlide.objects.create(title="Hidden Slide", image_alt="Campus", is_active=False)
    PageContent.objects.create(
        section_key=PageContent.SectionKey.HOME_INTRO,
        title="Welcome",
        body="Hello world",
        is_active=True,
    )

    response = client.get(reverse("api-site"))
    assert response.status_code == 200
    payload = response.json()
    assert payload["settings"]["school_name"] == "Vindhyaswori Adarsha Boarding School"
    assert len(payload["hero_slides"]) == 1
    assert payload["hero_slides"][0]["title"] == "Active Slide"
    assert "home_intro" in payload["page_contents"]

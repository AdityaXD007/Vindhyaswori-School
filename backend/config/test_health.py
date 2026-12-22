import datetime

import nepali_datetime
import pytest
from django.contrib.auth import get_user_model
from django.core.exceptions import ImproperlyConfigured
from django.urls import reverse

from config.settings import env, resolve_secret_key


@pytest.mark.django_db
def test_health_endpoint(client):
    response = client.get(reverse("api-health"))
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_nepali_datetime_conversion_smoke():
    ad_date = datetime.date(2026, 4, 14)
    bs_date = nepali_datetime.date.from_datetime_date(ad_date)
    assert bs_date.year == 2083
    assert bs_date.month == 1
    assert bs_date.day == 1


def test_custom_user_model_configured():
    user_model = get_user_model()
    assert user_model._meta.label == "accounts.User"


def test_debug_defaults_to_false_and_production_requires_real_secret_key():
    assert env.scheme["DEBUG"] == (bool, False)

    for bad_key in ("", "django-insecure-abc", "replace-with-a-long-random-secret-key", "short"):
        with pytest.raises(ImproperlyConfigured):
            resolve_secret_key(bad_key, debug=False)

    strong_key = "a" * 40
    assert resolve_secret_key(strong_key, debug=False) == strong_key
    assert resolve_secret_key("", debug=True).startswith("django-insecure-")

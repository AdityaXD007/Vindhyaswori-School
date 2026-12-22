"""Trigger on-demand Next.js ISR revalidation when content changes in Django admin."""

from __future__ import annotations

import json
import logging
import urllib.error
import urllib.request

from django.conf import settings

logger = logging.getLogger(__name__)


def trigger_frontend_revalidation(
    tags: list[str] | None = None, paths: list[str] | None = None
) -> bool:
    """Notify Next.js `/api/revalidate` so admin edits appear without a redeploy."""
    url = getattr(settings, "FRONTEND_REVALIDATE_URL", "").strip()
    secret = getattr(settings, "REVALIDATE_SECRET", "").strip()
    if not url or not secret:
        return False

    payload = json.dumps(
        {
            "secret": secret,
            "tags": tags or [],
            "paths": paths or [],
        }
    ).encode("utf-8")

    request = urllib.request.Request(
        url,
        data=payload,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=3) as response:
            return 200 <= response.status < 300
    except (urllib.error.URLError, TimeoutError, OSError) as exc:
        logger.warning("Frontend revalidation webhook failed: %s", exc)
        return False

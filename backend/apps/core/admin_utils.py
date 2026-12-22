"""Shared Django admin display utilities."""

from django.utils.html import format_html


def image_preview_html(image_field, *, height: int = 48) -> str:
    """Return a safe HTML thumbnail for Django admin list/detail views."""
    if not image_field:
        return "—"
    try:
        url = image_field.url
    except ValueError:
        return "—"
    return format_html(
        '<img src="{}" alt="" style="height:{}px;width:auto;max-width:96px;'
        'border-radius:4px;object-fit:cover;border:1px solid #d8e0e9;" />',
        url,
        height,
    )

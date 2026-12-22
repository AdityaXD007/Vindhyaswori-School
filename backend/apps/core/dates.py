"""Bikram Sambat (BS) and Gregorian (AD) date conversion & formatting helpers."""

from __future__ import annotations

import datetime
import re

import nepali_datetime

BS_MONTH_NAMES = (
    "",
    "Baisakh",
    "Jestha",
    "Ashadh",
    "Shrawan",
    "Bhadra",
    "Ashwin",
    "Kartik",
    "Mangsir",
    "Poush",
    "Magh",
    "Falgun",
    "Chaitra",
)

_BS_PATTERN = re.compile(r"^(\d{4})-(\d{1,2})-(\d{1,2})$")


def ad_to_bs(ad_date: datetime.date) -> nepali_datetime.date:
    """Convert an AD date to a nepali_datetime.date (BS)."""
    return nepali_datetime.date.from_datetime_date(ad_date)


def parse_bs_date(raw_bs: str) -> datetime.date:
    """Parse a BS date string (YYYY-MM-DD) and return the canonical AD date."""
    cleaned = raw_bs.strip()
    match = _BS_PATTERN.match(cleaned)
    if not match:
        raise ValueError("Enter a valid BS date in YYYY-MM-DD format (e.g. 2083-01-01).")
    year, month, day = (int(part) for part in match.groups())
    try:
        bs_date = nepali_datetime.date(year, month, day)
    except (ValueError, TypeError) as exc:
        raise ValueError(f"Invalid Bikram Sambat date '{cleaned}': {exc}") from exc
    return bs_date.to_datetime_date()


def format_bs_iso(ad_date: datetime.date | None) -> str:
    if ad_date is None:
        return ""
    bs_date = ad_to_bs(ad_date)
    return f"{bs_date.year:04d}-{bs_date.month:02d}-{bs_date.day:02d}"


def format_dual_date(ad_date: datetime.date | None) -> dict[str, str] | None:
    """Return both AD and BS representations for API responses."""
    if ad_date is None:
        return None
    bs_date = ad_to_bs(ad_date)
    bs_month_name = BS_MONTH_NAMES[bs_date.month]
    return {
        "ad": ad_date.isoformat(),
        "ad_formatted": ad_date.strftime("%b %d, %Y").replace(" 0", " "),
        "bs": f"{bs_date.year:04d}-{bs_date.month:02d}-{bs_date.day:02d}",
        "bs_formatted": f"{bs_date.year} {bs_month_name} {bs_date.day}",
    }


def format_dual_date_label(ad_date: datetime.date | None) -> str:
    """Human-readable dual date for Django admin lists."""
    dual = format_dual_date(ad_date)
    if not dual:
        return "—"
    return f"{dual['bs_formatted']} BS ({dual['ad_formatted']})"

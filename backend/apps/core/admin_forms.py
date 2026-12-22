"""Reusable Django admin form mixin allowing BS or AD date entry while storing AD."""

from __future__ import annotations

from django import forms
from django.core.exceptions import ValidationError
from django.forms.models import ModelFormMetaclass

from .dates import format_bs_iso, parse_bs_date


class BSADDateFormMetaclass(ModelFormMetaclass):
    """Registers `<field>_bs` as declared form fields so Django admin fieldsets accept them."""

    def __new__(mcs, name, bases, attrs):
        bs_fields = attrs.get("bs_date_fields")
        if bs_fields is None:
            for base in bases:
                if hasattr(base, "bs_date_fields"):
                    bs_fields = base.bs_date_fields
                    break
        for field_name in bs_fields or ():
            bs_field_name = f"{field_name}_bs"
            if bs_field_name not in attrs:
                label_base = field_name.replace("_", " ").capitalize()
                attrs[bs_field_name] = forms.CharField(
                    label=f"{label_base} (BS)",
                    required=False,
                    help_text=(
                        "Optional: Bikram Sambat date as YYYY-MM-DD (e.g. 2083-01-01). Saved as AD."
                    ),
                    widget=forms.TextInput(attrs={"placeholder": "YYYY-MM-DD (BS)"}),
                )
        return super().__new__(mcs, name, bases, attrs)


class BSADDateFormMixin(forms.ModelForm, metaclass=BSADDateFormMetaclass):
    """Adds a paired `<field>_bs` input for each AD DateField in `bs_date_fields`.

    Staff can enter either the AD date or the BS date (`YYYY-MM-DD`).
    Canonical storage is always the model's AD `DateField`.
    """

    bs_date_fields: tuple[str, ...] = ()

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._original_ad_dates = {}
        self._original_bs_dates = {}
        self._field_required_map = {}

        for field_name in self.bs_date_fields:
            if field_name not in self.fields:
                continue
            ad_field = self.fields[field_name]
            model_field = self._meta.model._meta.get_field(field_name)
            self._field_required_map[field_name] = not (model_field.blank or model_field.null)

            # Allow leaving AD blank when entering BS instead; enforced in clean().
            ad_field.required = False
            if not ad_field.help_text:
                ad_field.help_text = "Enter AD date, or use the BS date field below."

            existing_ad = getattr(self.instance, field_name, None) if self.instance.pk else None
            initial_bs = format_bs_iso(existing_ad)
            self._original_ad_dates[field_name] = existing_ad
            self._original_bs_dates[field_name] = initial_bs

            bs_field_name = f"{field_name}_bs"
            if bs_field_name in self.fields:
                self.fields[bs_field_name].initial = initial_bs
                self.initial[bs_field_name] = initial_bs

    def clean(self):
        cleaned_data = super().clean()

        for field_name in self.bs_date_fields:
            if field_name not in self.fields:
                continue
            bs_field_name = f"{field_name}_bs"
            ad_val = cleaned_data.get(field_name)
            bs_raw = (cleaned_data.get(bs_field_name) or "").strip()

            orig_ad = self._original_ad_dates.get(field_name)
            orig_bs = self._original_bs_dates.get(field_name, "")

            ad_changed = ad_val != orig_ad
            bs_changed = bs_raw != orig_bs

            bs_converted = None
            if bs_raw:
                try:
                    bs_converted = parse_bs_date(bs_raw)
                except ValueError as exc:
                    self.add_error(bs_field_name, ValidationError(str(exc)))
                    continue

            if bs_converted is not None:
                if ad_val is None:
                    cleaned_data[field_name] = bs_converted
                elif bs_changed and not ad_changed:
                    cleaned_data[field_name] = bs_converted
                elif ad_changed and not bs_changed:
                    # User edited AD date only; keep AD date.
                    pass
                elif ad_changed and bs_changed and ad_val != bs_converted:
                    self.add_error(
                        bs_field_name,
                        ValidationError(
                            "AD and BS dates do not match. Edit either the AD date or the BS date."
                        ),
                    )
            elif ad_val is None and self._field_required_map.get(field_name, False):
                self.add_error(
                    field_name,
                    ValidationError("Enter either an AD date or a BS date."),
                )

        return cleaned_data

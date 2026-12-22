import datetime
import re
import time

from rest_framework import serializers, status, throttling, views
from rest_framework.response import Response

from .models import AdmissionInquiry, ContactMessage

_PHONE_PATTERN = re.compile(r"^[0-9+\-\s()]{7,25}$")
MIN_FORM_FILL_SECONDS = 2.0


class SpamProtectionMixin(serializers.Serializer):
    """Honeypot and minimum fill-time spam checks (no intrusive CAPTCHA)."""

    website = serializers.CharField(required=False, allow_blank=True, write_only=True)
    form_started_at = serializers.FloatField(required=False, write_only=True)

    def validate(self, attrs):
        attrs = super().validate(attrs)
        honeypot = (attrs.pop("website", "") or "").strip()
        if honeypot:
            raise serializers.ValidationError("Spam submission detected.")

        started_at = attrs.pop("form_started_at", None)
        if started_at is not None:
            elapsed = time.time() - started_at
            if elapsed < MIN_FORM_FILL_SECONDS:
                raise serializers.ValidationError(
                    "Submission was too fast. Please review the form and try again."
                )
        return attrs


class AdmissionInquiryCreateSerializer(SpamProtectionMixin, serializers.ModelSerializer):
    class Meta:
        model = AdmissionInquiry
        fields = [
            "student_name",
            "date_of_birth",
            "applying_grade",
            "parent_name",
            "phone",
            "email",
            "message",
            "website",
            "form_started_at",
        ]

    def validate_phone(self, value: str) -> str:
        cleaned = value.strip()
        if not _PHONE_PATTERN.match(cleaned):
            raise serializers.ValidationError("Enter a valid phone number.")
        return cleaned

    def validate_date_of_birth(self, value: datetime.date) -> datetime.date:
        today = datetime.date.today()
        if value >= today:
            raise serializers.ValidationError("Date of birth must be in the past.")
        if value.year < today.year - 25:
            raise serializers.ValidationError("Please enter a valid student date of birth.")
        return value


class ContactMessageCreateSerializer(SpamProtectionMixin, serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = [
            "name",
            "email",
            "phone",
            "subject",
            "message",
            "website",
            "form_started_at",
        ]

    def validate_phone(self, value: str) -> str:
        cleaned = value.strip()
        if cleaned and not _PHONE_PATTERN.match(cleaned):
            raise serializers.ValidationError("Enter a valid phone number.")
        return cleaned


class AdmissionInquiryCreateView(views.APIView):
    throttle_classes = [throttling.ScopedRateThrottle]
    throttle_scope = "inquiry"

    def post(self, request):
        serializer = AdmissionInquiryCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        inquiry = serializer.save()
        return Response(
            {
                "id": inquiry.id,
                "detail": (
                    "Thank you. Your admission inquiry has been received by the school office."
                ),
            },
            status=status.HTTP_201_CREATED,
        )


class ContactMessageCreateView(views.APIView):
    throttle_classes = [throttling.ScopedRateThrottle]
    throttle_scope = "inquiry"

    def post(self, request):
        serializer = ContactMessageCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        msg = serializer.save()
        return Response(
            {
                "id": msg.id,
                "detail": "Thank you. Your message has been sent to the school office.",
            },
            status=status.HTTP_201_CREATED,
        )

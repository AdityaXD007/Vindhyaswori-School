from django.db.models import Q
from django.utils import timezone
from rest_framework import generics, serializers

from apps.core.dates import format_dual_date

from .models import CalendarEvent, NewsEvent, Notice, NoticeAttachment


class NoticeAttachmentSerializer(serializers.ModelSerializer):
    is_image = serializers.BooleanField(read_only=True)

    class Meta:
        model = NoticeAttachment
        fields = ["id", "title", "file", "is_image", "display_order"]


class NoticeListSerializer(serializers.ModelSerializer):
    category_label = serializers.CharField(source="get_category_display", read_only=True)
    published_date = serializers.SerializerMethodField()
    attachment_count = serializers.SerializerMethodField()

    class Meta:
        model = Notice
        fields = [
            "id",
            "title",
            "slug",
            "category",
            "category_label",
            "summary",
            "published_date",
            "is_pinned",
            "attachment_count",
        ]

    def get_published_date(self, obj):
        return format_dual_date(obj.published_date)

    def get_attachment_count(self, obj):
        return obj.attachments.count()


class NoticeDetailSerializer(NoticeListSerializer):
    attachments = NoticeAttachmentSerializer(many=True, read_only=True)

    class Meta(NoticeListSerializer.Meta):
        fields = [*NoticeListSerializer.Meta.fields, "body", "attachments"]


class NewsEventSerializer(serializers.ModelSerializer):
    kind_label = serializers.CharField(source="get_kind_display", read_only=True)
    event_date = serializers.SerializerMethodField()
    end_date = serializers.SerializerMethodField()

    class Meta:
        model = NewsEvent
        fields = [
            "id",
            "title",
            "slug",
            "kind",
            "kind_label",
            "summary",
            "body",
            "cover_image",
            "cover_image_alt",
            "event_date",
            "end_date",
            "location",
            "is_featured",
        ]

    def get_event_date(self, obj):
        return format_dual_date(obj.event_date)

    def get_end_date(self, obj):
        return format_dual_date(obj.end_date)


class CalendarEventSerializer(serializers.ModelSerializer):
    event_type_label = serializers.CharField(source="get_event_type_display", read_only=True)
    start_date = serializers.SerializerMethodField()
    end_date = serializers.SerializerMethodField()

    class Meta:
        model = CalendarEvent
        fields = [
            "id",
            "title",
            "event_type",
            "event_type_label",
            "start_date",
            "end_date",
            "description",
        ]

    def get_start_date(self, obj):
        return format_dual_date(obj.start_date)

    def get_end_date(self, obj):
        return format_dual_date(obj.end_date)


class NoticeListView(generics.ListAPIView):
    serializer_class = NoticeListSerializer

    def get_queryset(self):
        qs = Notice.objects.filter(is_published=True).prefetch_related("attachments")
        category = self.request.query_params.get("category")
        if category and category != "all":
            qs = qs.filter(category=category)
        search = (self.request.query_params.get("search") or "").strip()
        if search:
            qs = qs.filter(
                Q(title__icontains=search)
                | Q(summary__icontains=search)
                | Q(body__icontains=search)
            )
        return qs


class NoticeDetailView(generics.RetrieveAPIView):
    serializer_class = NoticeDetailSerializer
    lookup_field = "slug"

    def get_queryset(self):
        return Notice.objects.filter(is_published=True).prefetch_related("attachments")


class NewsEventListView(generics.ListAPIView):
    serializer_class = NewsEventSerializer

    def get_queryset(self):
        qs = NewsEvent.objects.filter(is_published=True)
        kind = self.request.query_params.get("kind")
        if kind in {NewsEvent.Kind.NEWS, NewsEvent.Kind.EVENT}:
            qs = qs.filter(kind=kind)
        if self.request.query_params.get("featured") == "true":
            qs = qs.filter(is_featured=True)
        if self.request.query_params.get("upcoming") == "true":
            qs = qs.filter(event_date__gte=timezone.localdate()).order_by("event_date", "id")
        return qs


class NewsEventDetailView(generics.RetrieveAPIView):
    serializer_class = NewsEventSerializer
    lookup_field = "slug"

    def get_queryset(self):
        return NewsEvent.objects.filter(is_published=True)


class CalendarEventListView(generics.ListAPIView):
    serializer_class = CalendarEventSerializer
    pagination_class = None

    def get_queryset(self):
        qs = CalendarEvent.objects.filter(is_published=True)
        year = self.request.query_params.get("year")
        month = self.request.query_params.get("month")
        event_type = self.request.query_params.get("event_type")
        if year and year.isdigit():
            qs = qs.filter(start_date__year=int(year))
        if month and month.isdigit():
            qs = qs.filter(start_date__month=int(month))
        if event_type and event_type != "all":
            qs = qs.filter(event_type=event_type)
        return qs

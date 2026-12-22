from rest_framework import generics, serializers

from apps.core.dates import format_dual_date

from .models import GalleryAlbum, GalleryPhoto


class GalleryPhotoSerializer(serializers.ModelSerializer):
    class Meta:
        model = GalleryPhoto
        fields = ["id", "image", "alt_text", "caption", "display_order"]


class GalleryAlbumListSerializer(serializers.ModelSerializer):
    category_label = serializers.CharField(source="get_category_display", read_only=True)
    event_date = serializers.SerializerMethodField()
    photo_count = serializers.SerializerMethodField()

    class Meta:
        model = GalleryAlbum
        fields = [
            "id",
            "title",
            "slug",
            "category",
            "category_label",
            "description",
            "cover_image",
            "cover_image_alt",
            "event_date",
            "photo_count",
            "display_order",
        ]

    def get_event_date(self, obj):
        return format_dual_date(obj.event_date)

    def get_photo_count(self, obj):
        return obj.photos.count()


class GalleryAlbumDetailSerializer(GalleryAlbumListSerializer):
    photos = GalleryPhotoSerializer(many=True, read_only=True)

    class Meta(GalleryAlbumListSerializer.Meta):
        fields = [*GalleryAlbumListSerializer.Meta.fields, "photos"]


class GalleryAlbumListView(generics.ListAPIView):
    serializer_class = GalleryAlbumListSerializer
    pagination_class = None

    def get_queryset(self):
        qs = GalleryAlbum.objects.filter(is_published=True).prefetch_related("photos")
        category = self.request.query_params.get("category")
        if category and category != "all":
            qs = qs.filter(category=category)
        return qs


class GalleryAlbumDetailView(generics.RetrieveAPIView):
    serializer_class = GalleryAlbumDetailSerializer
    lookup_field = "slug"

    def get_queryset(self):
        return GalleryAlbum.objects.filter(is_published=True).prefetch_related("photos")

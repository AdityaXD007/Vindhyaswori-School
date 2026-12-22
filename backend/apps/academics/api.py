from rest_framework import generics, serializers

from .models import AcademicLevel, ExtracurricularActivity, Facility


class AcademicLevelSerializer(serializers.ModelSerializer):
    class Meta:
        model = AcademicLevel
        fields = [
            "id",
            "name",
            "slug",
            "grade_range",
            "summary",
            "curriculum_details",
            "image",
            "image_alt",
            "display_order",
        ]


class ExtracurricularActivitySerializer(serializers.ModelSerializer):
    category_label = serializers.CharField(source="get_category_display", read_only=True)

    class Meta:
        model = ExtracurricularActivity
        fields = [
            "id",
            "title",
            "category",
            "category_label",
            "description",
            "image",
            "image_alt",
            "display_order",
        ]


class FacilitySerializer(serializers.ModelSerializer):
    class Meta:
        model = Facility
        fields = [
            "id",
            "title",
            "slug",
            "description",
            "image",
            "image_alt",
            "display_order",
        ]


class AcademicLevelListView(generics.ListAPIView):
    serializer_class = AcademicLevelSerializer
    pagination_class = None

    def get_queryset(self):
        return AcademicLevel.objects.filter(is_active=True)


class ExtracurricularActivityListView(generics.ListAPIView):
    serializer_class = ExtracurricularActivitySerializer
    pagination_class = None

    def get_queryset(self):
        return ExtracurricularActivity.objects.filter(is_active=True)


class FacilityListView(generics.ListAPIView):
    serializer_class = FacilitySerializer
    pagination_class = None

    def get_queryset(self):
        return Facility.objects.filter(is_active=True)

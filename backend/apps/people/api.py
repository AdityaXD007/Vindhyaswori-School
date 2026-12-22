from rest_framework import generics, serializers

from .models import StaffMember


class StaffMemberSerializer(serializers.ModelSerializer):
    group_label = serializers.CharField(source="get_group_display", read_only=True)

    class Meta:
        model = StaffMember
        fields = [
            "id",
            "full_name",
            "role_title",
            "group",
            "group_label",
            "department",
            "qualification",
            "photo",
            "photo_alt",
            "bio",
            "display_order",
        ]


class StaffMemberListView(generics.ListAPIView):
    serializer_class = StaffMemberSerializer
    pagination_class = None

    def get_queryset(self):
        qs = StaffMember.objects.filter(is_active=True)
        group = self.request.query_params.get("group")
        if group and group != "all":
            qs = qs.filter(group=group)
        department = (self.request.query_params.get("department") or "").strip()
        if department:
            qs = qs.filter(department__icontains=department)
        return qs

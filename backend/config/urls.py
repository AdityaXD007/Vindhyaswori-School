"""URL configuration for Vindhyaswori Adarsha Boarding School."""

from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.http import JsonResponse
from django.urls import path

from apps.academics.api import (
    AcademicLevelListView,
    ExtracurricularActivityListView,
    FacilityListView,
)
from apps.core.api import SiteBundleAPIView
from apps.gallery.api import GalleryAlbumDetailView, GalleryAlbumListView
from apps.inquiries.api import AdmissionInquiryCreateView, ContactMessageCreateView
from apps.people.api import StaffMemberListView
from apps.publications.api import (
    CalendarEventListView,
    NewsEventDetailView,
    NewsEventListView,
    NoticeDetailView,
    NoticeListView,
)


def health_check(_request):
    return JsonResponse({"status": "ok"})


urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/health/", health_check, name="api-health"),
    path("api/site/", SiteBundleAPIView.as_view(), name="api-site"),
    path("api/academics/levels/", AcademicLevelListView.as_view(), name="api-academic-levels"),
    path(
        "api/academics/activities/",
        ExtracurricularActivityListView.as_view(),
        name="api-academic-activities",
    ),
    path("api/facilities/", FacilityListView.as_view(), name="api-facilities"),
    path("api/notices/", NoticeListView.as_view(), name="api-notice-list"),
    path("api/notices/<slug:slug>/", NoticeDetailView.as_view(), name="api-notice-detail"),
    path("api/news-events/", NewsEventListView.as_view(), name="api-news-event-list"),
    path(
        "api/news-events/<slug:slug>/",
        NewsEventDetailView.as_view(),
        name="api-news-event-detail",
    ),
    path("api/calendar/", CalendarEventListView.as_view(), name="api-calendar-list"),
    path("api/staff/", StaffMemberListView.as_view(), name="api-staff-list"),
    path("api/gallery/", GalleryAlbumListView.as_view(), name="api-gallery-list"),
    path("api/gallery/<slug:slug>/", GalleryAlbumDetailView.as_view(), name="api-gallery-detail"),
    path(
        "api/inquiries/admissions/",
        AdmissionInquiryCreateView.as_view(),
        name="api-admission-inquiry",
    ),
    path(
        "api/inquiries/contact/",
        ContactMessageCreateView.as_view(),
        name="api-contact-message",
    ),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

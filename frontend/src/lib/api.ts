import {
  placeholderAcademicLevels,
  placeholderActivities,
  placeholderCalendarEvents,
  placeholderEvents,
  placeholderFacilities,
  placeholderGalleryAlbums,
  placeholderNotices,
  placeholderSiteBundle,
  placeholderStaff,
} from "./placeholder-data";
import type {
  AcademicLevel,
  CalendarEventItem,
  ExtracurricularActivity,
  Facility,
  GalleryAlbum,
  NewsEventItem,
  NoticeItem,
  PaginatedResponse,
  SiteBundle,
  StaffMember,
} from "./types";

const API_BASE = (
  process.env.API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "http://127.0.0.1:8000/api"
).replace(/\/$/, "");

export const PUBLIC_API_BASE = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api"
).replace(/\/$/, "");

async function fetchJson<T>(
  path: string,
  options: { tags?: string[]; revalidate?: number } = {}
): Promise<T | null> {
  try {
    const response = await fetch(`${API_BASE}${path}`, {
      next: {
        revalidate: options.revalidate ?? 60,
        tags: options.tags,
      },
    });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export async function getSiteBundle(): Promise<SiteBundle> {
  const data = await fetchJson<SiteBundle>("/site/", { tags: ["site", "hero", "pages"] });
  if (!data) return placeholderSiteBundle;
  return {
    settings: {
      ...placeholderSiteBundle.settings,
      ...data.settings,
      logo: data.settings.logo || placeholderSiteBundle.settings.logo,
    },
    hero_slides: data.hero_slides.length > 0 ? data.hero_slides : placeholderSiteBundle.hero_slides,
    page_contents: {
      ...placeholderSiteBundle.page_contents,
      ...data.page_contents,
    },
  };
}

export async function getAcademicLevels(): Promise<AcademicLevel[]> {
  const data = await fetchJson<AcademicLevel[]>("/academics/levels/", { tags: ["academics"] });
  return data && data.length > 0 ? data : placeholderAcademicLevels;
}

export async function getExtracurricularActivities(): Promise<ExtracurricularActivity[]> {
  const data = await fetchJson<ExtracurricularActivity[]>("/academics/activities/", {
    tags: ["academics"],
  });
  return data && data.length > 0 ? data : placeholderActivities;
}

export async function getFacilities(): Promise<Facility[]> {
  const data = await fetchJson<Facility[]>("/facilities/", { tags: ["facilities"] });
  return data && data.length > 0 ? data : placeholderFacilities;
}

export async function getNotices(params?: {
  category?: string;
  search?: string;
  page?: number;
}): Promise<PaginatedResponse<NoticeItem>> {
  const qs = new URLSearchParams();
  if (params?.category && params.category !== "all") qs.set("category", params.category);
  if (params?.search) qs.set("search", params.search);
  if (params?.page && params.page > 1) qs.set("page", String(params.page));

  const query = qs.toString() ? `?${qs.toString()}` : "";
  const data = await fetchJson<PaginatedResponse<NoticeItem>>(`/notices/${query}`, {
    tags: ["notices"],
  });
  if (data) return data;

  const q = (params?.search || "").toLowerCase();
  const cat = params?.category || "all";
  const filtered = placeholderNotices.filter(
    (item) =>
      (cat === "all" || item.category === cat) &&
      (!q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q))
  );
  return { count: filtered.length, next: null, previous: null, results: filtered };
}

export async function getNoticeBySlug(slug: string): Promise<NoticeItem | null> {
  const data = await fetchJson<NoticeItem>(`/notices/${encodeURIComponent(slug)}/`, {
    tags: ["notices"],
  });
  if (data) return data;
  return placeholderNotices.find((item) => item.slug === slug) ?? null;
}

export async function getNewsEvents(params?: {
  kind?: "news" | "event";
  featured?: boolean;
  page?: number;
}): Promise<PaginatedResponse<NewsEventItem>> {
  const qs = new URLSearchParams();
  if (params?.kind) qs.set("kind", params.kind);
  if (params?.featured) qs.set("featured", "true");
  if (params?.page && params.page > 1) qs.set("page", String(params.page));

  const query = qs.toString() ? `?${qs.toString()}` : "";
  const data = await fetchJson<PaginatedResponse<NewsEventItem>>(`/news-events/${query}`, {
    tags: ["news-events"],
  });
  if (data) return data;

  const filtered = placeholderEvents.filter((item) => {
    if (params?.kind && item.kind !== params.kind) return false;
    if (params?.featured && !item.is_featured) return false;
    return true;
  });
  return { count: filtered.length, next: null, previous: null, results: filtered };
}

export async function getNewsEventBySlug(slug: string): Promise<NewsEventItem | null> {
  const data = await fetchJson<NewsEventItem>(`/news-events/${encodeURIComponent(slug)}/`, {
    tags: ["news-events"],
  });
  if (data) return data;
  return placeholderEvents.find((item) => item.slug === slug) ?? null;
}

export async function getCalendarEvents(): Promise<CalendarEventItem[]> {
  const data = await fetchJson<CalendarEventItem[]>("/calendar/", { tags: ["calendar"] });
  return data && data.length > 0 ? data : placeholderCalendarEvents;
}

export async function getStaffMembers(group?: string): Promise<StaffMember[]> {
  const query = group && group !== "all" ? `?group=${encodeURIComponent(group)}` : "";
  const data = await fetchJson<StaffMember[]>(`/staff/${query}`, { tags: ["staff"] });
  if (data && data.length > 0) return data;
  return group && group !== "all"
    ? placeholderStaff.filter((person) => person.group === group)
    : placeholderStaff;
}

export async function getGalleryAlbums(): Promise<GalleryAlbum[]> {
  const data = await fetchJson<GalleryAlbum[]>("/gallery/", { tags: ["gallery"] });
  return data && data.length > 0 ? data : placeholderGalleryAlbums;
}

export async function getGalleryAlbumBySlug(slug: string): Promise<GalleryAlbum | null> {
  const data = await fetchJson<GalleryAlbum>(`/gallery/${encodeURIComponent(slug)}/`, {
    tags: ["gallery"],
  });
  if (data) return data;
  return placeholderGalleryAlbums.find((album) => album.slug === slug) ?? null;
}

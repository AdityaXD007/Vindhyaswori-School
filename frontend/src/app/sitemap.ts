import type { MetadataRoute } from "next";

import { getGalleryAlbums, getNewsEvents, getNotices } from "@/lib/api";
import { SITE_URL } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${SITE_URL}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/academics`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/facilities`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/admissions`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/notices`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/news-events`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/calendar`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/gallery`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/faculty`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
  ];

  const [notices, newsEvents, albums] = await Promise.all([
    getNotices(),
    getNewsEvents(),
    getGalleryAlbums(),
  ]);

  const noticeRoutes: MetadataRoute.Sitemap = notices.results.map((item) => ({
    url: `${SITE_URL}/notices/${item.slug}`,
    lastModified: new Date(item.published_date.ad),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const eventRoutes: MetadataRoute.Sitemap = newsEvents.results.map((item) => ({
    url: `${SITE_URL}/news-events/${item.slug}`,
    lastModified: new Date(item.event_date.ad),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const albumRoutes: MetadataRoute.Sitemap = albums.map((album) => ({
    url: `${SITE_URL}/gallery/${album.slug}`,
    lastModified: album.event_date ? new Date(album.event_date.ad) : now,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...staticRoutes, ...noticeRoutes, ...eventRoutes, ...albumRoutes];
}

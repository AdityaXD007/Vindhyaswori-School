import type { SiteSettings } from "./types";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
).replace(/\/$/, "");

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}

export function buildSchoolJsonLd(settings: SiteSettings) {
  const sameAs = [settings.facebook_url, settings.youtube_url, settings.instagram_url].filter(
    Boolean
  );

  return {
    "@context": "https://schema.org",
    "@type": "School",
    name: settings.school_name,
    description:
      settings.tagline ||
      "Vindhyaswori Adarsha Boarding School in Pokhara, Kaski, Nepal.",
    url: SITE_URL,
    logo: settings.logo ? absoluteUrl(settings.logo) : undefined,
    image: absoluteUrl("/images/banners/school-banner.jpg"),
    telephone: settings.phone_primary || undefined,
    email: settings.email || undefined,
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.address,
      addressLocality: "Pokhara",
      addressRegion: "Gandaki Province",
      addressCountry: "NP",
    },
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

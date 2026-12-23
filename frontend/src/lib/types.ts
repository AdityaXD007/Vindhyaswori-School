export interface DualDate {
  ad: string;
  ad_formatted: string;
  bs: string;
  bs_formatted: string;
}

export interface SiteSettings {
  school_name: string;
  tagline: string;
  logo: string | null;
  logo_alt: string;
  address: string;
  phone_primary: string;
  phone_secondary: string;
  email: string;
  office_hours: string;
  map_embed_url: string;
  facebook_url: string;
  youtube_url: string;
  instagram_url: string;
  admission_banner_active: boolean;
  admission_banner_text: string;
}

export interface HeroSlide {
  id: number;
  eyebrow: string;
  title: string;
  subtitle: string;
  image: string | null;
  image_alt: string;
  primary_cta_label: string;
  primary_cta_url: string;
  secondary_cta_label: string;
  secondary_cta_url: string;
  display_order: number;
}

export interface PageContent {
  section_key: string;
  eyebrow: string;
  title: string;
  body: string;
  image: string | null;
  image_alt: string;
  attribution: string;
  display_order: number;
}

export interface SiteBundle {
  settings: SiteSettings;
  hero_slides: HeroSlide[];
  page_contents: Record<string, PageContent>;
}

export interface AcademicLevel {
  id: number;
  name: string;
  slug: string;
  grade_range: string;
  summary: string;
  curriculum_details: string;
  image: string | null;
  image_alt: string;
  display_order: number;
}

export interface ExtracurricularActivity {
  id: number;
  title: string;
  category: string;
  category_label: string;
  description: string;
  image: string | null;
  image_alt: string;
  display_order: number;
}

export interface Facility {
  id: number;
  title: string;
  slug: string;
  description: string;
  image: string | null;
  image_alt: string;
  display_order: number;
}

export interface NoticeAttachment {
  id: number;
  title: string;
  file: string;
  is_image: boolean;
  display_order: number;
}

export interface NoticeItem {
  id: number;
  title: string;
  slug: string;
  category: string;
  category_label: string;
  summary: string;
  body?: string;
  published_date: DualDate;
  is_pinned: boolean;
  attachment_count: number;
  attachments?: NoticeAttachment[];
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface NewsEventItem {
  id: number;
  title: string;
  slug: string;
  kind: "news" | "event";
  kind_label: string;
  summary: string;
  body: string;
  cover_image: string | null;
  cover_image_alt: string;
  event_date: DualDate;
  end_date: DualDate | null;
  location: string;
  is_featured: boolean;
}

export interface CalendarEventItem {
  id: number;
  title: string;
  event_type: "academic" | "exam" | "holiday" | "eca" | "meeting";
  event_type_label: string;
  start_date: DualDate;
  end_date: DualDate | null;
  description: string;
}

export interface StaffMember {
  id: number;
  full_name: string;
  role_title: string;
  group: "leadership" | "management_committee" | "faculty" | "administration";
  group_label: string;
  department: string;
  qualification: string;
  photo: string | null;
  photo_alt: string;
  bio: string;
  display_order: number;
}

export interface GalleryPhoto {
  id: number;
  image: string;
  alt_text: string;
  caption: string;
  display_order: number;
}

export interface GalleryAlbum {
  id: number;
  title: string;
  slug: string;
  category: string;
  category_label: string;
  description: string;
  cover_image: string | null;
  cover_image_alt: string;
  event_date: DualDate | null;
  photo_count: number;
  display_order: number;
  photos?: GalleryPhoto[];
}

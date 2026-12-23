import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { GalleryGrid } from "@/components/ui/GalleryGrid";
import { PageHero } from "@/components/ui/PageHero";
import { getGalleryAlbumBySlug } from "@/lib/api";

interface AlbumDetailProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: AlbumDetailProps): Promise<Metadata> {
  const { slug } = await params;
  const album = await getGalleryAlbumBySlug(slug);
  if (!album) return { title: "Album Not Found" };
  return {
    title: album.title,
    description: album.description || album.title,
  };
}

export default async function GalleryAlbumDetailPage({ params }: AlbumDetailProps) {
  const { slug } = await params;
  const album = await getGalleryAlbumBySlug(slug);
  if (!album) notFound();

  const photos = album.photos ?? [];

  return (
    <>
      <PageHero title={album.title} breadcrumbLabel="Gallery Album" />

      <section className="section">
        <div className="container">
          <div className="prose-meta">
            <span className="tag">{album.category_label}</span>
            {album.event_date ? (
              <span>
                {album.event_date.bs_formatted} BS ({album.event_date.ad_formatted})
              </span>
            ) : null}
            <span>
              {photos.length} {photos.length === 1 ? "photo" : "photos"}
            </span>
          </div>

          {album.description ? (
            <p style={{ color: "var(--muted)", maxWidth: "700px", marginBottom: "1.75rem" }}>
              {album.description}
            </p>
          ) : null}

          {photos.length === 0 ? (
            <p style={{ color: "var(--muted)" }}>Photos will be added to this album soon.</p>
          ) : (
            <GalleryGrid photos={photos} />
          )}

          <div style={{ marginTop: "2rem" }}>
            <Link href="/gallery" className="btn btn-outline-dark btn-sm">
              ← Back to All Albums
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

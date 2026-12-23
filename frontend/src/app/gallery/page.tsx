import type { Metadata } from "next";

import { GalleryAlbumsFilter } from "@/components/ui/GalleryAlbumsFilter";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getGalleryAlbums } from "@/lib/api";

export const metadata: Metadata = {
  title: "Photo Gallery",
  description:
    "Photo albums capturing campus life, assemblies, classrooms, sports, and events at Vindhyaswori Adarsha Boarding School.",
};

export default async function GalleryPage() {
  const albums = await getGalleryAlbums();

  return (
    <>
      <PageHero title="Photo Gallery" breadcrumbLabel="Gallery" />

      <section className="section">
        <div className="container">
          <SectionHeading
            eyebrow="Moments at School"
            title="Photo Albums"
            subtitle="Select an album to browse photographs with full-screen keyboard-accessible viewing."
          />
          <GalleryAlbumsFilter albums={albums} />
        </div>
      </section>
    </>
  );
}

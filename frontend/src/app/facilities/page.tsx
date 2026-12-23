import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { PageHero } from "@/components/ui/PageHero";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getFacilities } from "@/lib/api";

export const metadata: Metadata = {
  title: "Facilities",
  description:
    "Explore campus facilities including classrooms, library, sports courtyard, and school transportation.",
};

export default async function FacilitiesPage() {
  const facilities = await getFacilities();

  return (
    <>
      <PageHero title="School Facilities" breadcrumbLabel="Facilities" />

      <section className="section">
        <div className="container">
          <div className="section-header-bar">
            <SectionHeading
              eyebrow="Learning Environment"
              title="Spaces That Support Every Student"
              subtitle="Campus infrastructure supporting academics, co-curricular growth, and student well-being."
            />
            <Link href="/contact" className="btn btn-outline-dark btn-sm">
              Schedule a Campus Visit
            </Link>
          </div>

          <div className="editorial-rows">
            {facilities.map((facility, idx) => (
              <article
                key={facility.id}
                id={facility.slug}
                className={`editorial-row${idx % 2 === 1 ? " editorial-row-reverse" : ""}`}
              >
                <div className="editorial-row-media">
                  {facility.image ? (
                    <Image
                      src={facility.image}
                      alt={facility.image_alt || facility.title}
                      width={900}
                      height={600}
                      sizes="(max-width: 1023px) 100vw, 48vw"
                    />
                  ) : null}
                </div>
                <div className="editorial-row-content">
                  <span className="eyebrow">0{idx + 1}</span>
                  <h3>{facility.title}</h3>
                  <p>{facility.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

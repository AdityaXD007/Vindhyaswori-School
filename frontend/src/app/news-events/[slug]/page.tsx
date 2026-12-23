import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PageHero } from "@/components/ui/PageHero";
import { getNewsEventBySlug } from "@/lib/api";

interface NewsEventDetailProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: NewsEventDetailProps): Promise<Metadata> {
  const { slug } = await params;
  const item = await getNewsEventBySlug(slug);
  if (!item) return { title: "Event Not Found" };
  return {
    title: item.title,
    description: item.summary || item.title,
  };
}

export default async function NewsEventDetailPage({ params }: NewsEventDetailProps) {
  const { slug } = await params;
  const item = await getNewsEventBySlug(slug);
  if (!item) notFound();

  return (
    <>
      <PageHero title={item.title} breadcrumbLabel={item.kind_label} />

      <section className="section">
        <div className="container prose">
          <div className="prose-meta">
            <span className="tag">{item.kind_label}</span>
            <span>
              <strong>{item.event_date.bs_formatted} BS</strong> ({item.event_date.ad_formatted})
              {item.end_date
                ? ` — ${item.end_date.bs_formatted} BS (${item.end_date.ad_formatted})`
                : ""}
            </span>
            {item.location ? <span>Venue: {item.location}</span> : null}
          </div>

          {item.cover_image ? (
            <div style={{ marginBottom: "1.5rem", borderRadius: "8px", overflow: "hidden" }}>
              <Image
                src={item.cover_image}
                alt={item.cover_image_alt || item.title}
                width={1000}
                height={620}
                sizes="(max-width: 767px) 100vw, 760px"
              />
            </div>
          ) : null}

          {item.body.split("\n\n").map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}

          <div style={{ marginTop: "2rem" }}>
            <Link href="/news-events" className="btn btn-outline-dark btn-sm">
              ← Back to News &amp; Events
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

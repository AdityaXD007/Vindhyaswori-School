import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { PageHero } from "@/components/ui/PageHero";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getNewsEvents } from "@/lib/api";

export const metadata: Metadata = {
  title: "News & Events",
  description:
    "School news, student programmes, and upcoming events at Vindhyaswori Adarsha Boarding School.",
};

interface NewsEventsPageProps {
  searchParams: Promise<{ kind?: string }>;
}

export default async function NewsEventsPage({ searchParams }: NewsEventsPageProps) {
  const sp = await searchParams;
  const kind = sp.kind === "news" || sp.kind === "event" ? sp.kind : undefined;
  const data = await getNewsEvents({ kind });

  return (
    <>
      <PageHero title="News & Events" breadcrumbLabel="News & Events" />

      <section className="section">
        <div className="container">
          <div className="section-header-bar">
            <SectionHeading
              eyebrow="School Life"
              title="Latest Updates & Programmes"
              subtitle="Highlights from classrooms, sports, cultural celebrations, and upcoming school dates."
            />
            <Link href="/calendar" className="btn btn-outline-dark btn-sm">
              Open Academic Calendar
            </Link>
          </div>

          <div className="filter-bar" role="navigation" aria-label="Filter news and events">
            <Link
              href="/news-events"
              className={`filter-pill${!kind ? " active" : ""}`}
            >
              All
            </Link>
            <Link
              href="/news-events?kind=event"
              className={`filter-pill${kind === "event" ? " active" : ""}`}
            >
              Events
            </Link>
            <Link
              href="/news-events?kind=news"
              className={`filter-pill${kind === "news" ? " active" : ""}`}
            >
              News
            </Link>
          </div>

          {data.results.length === 0 ? (
            <p style={{ color: "var(--muted)" }}>No news or events published yet.</p>
          ) : (
            <div className="editorial-rows">
              {data.results.map((item, idx) => (
                <article
                  key={item.id}
                  className={`editorial-row${idx % 2 === 1 ? " editorial-row-reverse" : ""}`}
                >
                  <div className="editorial-row-media">
                    {item.cover_image ? (
                      <Image
                        src={item.cover_image}
                        alt={item.cover_image_alt || item.title}
                        width={900}
                        height={580}
                        sizes="(max-width: 1023px) 100vw, 48vw"
                      />
                    ) : null}
                  </div>
                  <div className="editorial-row-content">
                    <div className="notice-tags">
                      <span className="tag">{item.kind_label}</span>
                      <span className="timeline-date">
                        {item.event_date.bs_formatted} BS · {item.event_date.ad_formatted}
                      </span>
                    </div>
                    <h3>
                      <Link href={`/news-events/${item.slug}`}>{item.title}</Link>
                    </h3>
                    <p>{item.summary}</p>
                    {item.location ? (
                      <p style={{ fontSize: "0.86rem" }}>
                        <strong>Venue:</strong> {item.location}
                      </p>
                    ) : null}
                    <Link href={`/news-events/${item.slug}`} className="btn btn-blue btn-sm">
                      Read More →
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

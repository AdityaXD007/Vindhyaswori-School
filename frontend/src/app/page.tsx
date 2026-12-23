import Image from "next/image";
import Link from "next/link";

import { GalleryGrid } from "@/components/ui/GalleryGrid";
import { HeroSlider } from "@/components/ui/HeroSlider";
import { NoticeRow } from "@/components/ui/NoticeRow";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { en } from "@/i18n/en";
import {
  getGalleryAlbums,
  getNewsEvents,
  getNotices,
  getSiteBundle,
} from "@/lib/api";
import { placeholderGalleryPhotos } from "@/lib/placeholder-data";

export default async function HomePage() {
  const [bundle, noticesData, eventsData, albums] = await Promise.all([
    getSiteBundle(),
    getNotices(),
    getNewsEvents({ featured: true }),
    getGalleryAlbums(),
  ]);

  const { settings, hero_slides: slides, page_contents: sections } = bundle;
  const notices = noticesData.results.slice(0, 4);
  const events = eventsData.results.slice(0, 3);
  const galleryPhotos = albums.flatMap((a) => a.photos ?? []).slice(0, 4);
  const displayGallery =
    galleryPhotos.length > 0 ? galleryPhotos : placeholderGalleryPhotos;

  const intro = sections.home_intro;
  const pillars = [sections.about_vision, sections.about_mission, sections.about_values].filter(
    Boolean
  );

  return (
    <>
      {/* 1. Full-bleed unobstructed banner showcase */}
      <HeroSlider slides={slides} />

      {/* 2. Docked Quick-Access Strip (no floating card clutter) */}
      <div className="quick-ribbon" aria-label="Quick school links">
        <div className="container quick-ribbon-grid">
          <Link href="/admissions" className="quick-ribbon-item">
            <span>
              <span className="quick-ribbon-label">Admissions</span>
              <span className="quick-ribbon-sub">Process &amp; online enquiry</span>
            </span>
            <span className="quick-ribbon-arrow" aria-hidden="true">→</span>
          </Link>
          <Link href="/notices" className="quick-ribbon-item">
            <span>
              <span className="quick-ribbon-label">Notice Board</span>
              <span className="quick-ribbon-sub">Official circulars &amp; routines</span>
            </span>
            <span className="quick-ribbon-arrow" aria-hidden="true">→</span>
          </Link>
          <Link href="/calendar" className="quick-ribbon-item">
            <span>
              <span className="quick-ribbon-label">Academic Calendar</span>
              <span className="quick-ribbon-sub">BS &amp; AD school schedule</span>
            </span>
            <span className="quick-ribbon-arrow" aria-hidden="true">→</span>
          </Link>
          <Link href="/academics" className="quick-ribbon-item">
            <span>
              <span className="quick-ribbon-label">Academics &amp; ECA</span>
              <span className="quick-ribbon-sub">Levels, curriculum &amp; clubs</span>
            </span>
            <span className="quick-ribbon-arrow" aria-hidden="true">→</span>
          </Link>
        </div>
      </div>

      {/* 3. Editorial Welcome & Guiding Pillars (warm ivory band, no 3-card grid) */}
      {intro ? (
        <section className="section section-ivory" aria-labelledby="welcome-heading">
          <div className="container editorial-split">
            <div className="editorial-photo-frame">
              {intro.image ? (
                <Image
                  src={intro.image}
                  alt={intro.image_alt || intro.title}
                  width={1000}
                  height={750}
                  sizes="(max-width: 1023px) 100vw, 48vw"
                />
              ) : null}
              <p className="editorial-photo-caption">{settings.address}</p>
            </div>

            <div>
              <SectionHeading
                id="welcome-heading"
                eyebrow={intro.eyebrow}
                title={intro.title}
              />
              {intro.body.split("\n\n").map((paragraph, idx) => (
                <p key={idx} className={idx === 0 ? "editorial-lead" : "editorial-body"}>
                  {paragraph}
                </p>
              ))}
              <Link href="/about" className="btn btn-blue">
                {en.home.readMoreAbout}
              </Link>

              {pillars.length > 0 ? (
                <ol className="pillars-list">
                  {pillars.map((pillar, idx) => (
                    <li className="pillar-row" key={pillar.section_key}>
                      <span className="pillar-num" aria-hidden="true">
                        0{idx + 1}
                      </span>
                      <div>
                        <h3>{pillar.title}</h3>
                        <p>{pillar.body}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      {/* 4. Notice Board Ledger + Upcoming Events Timeline (side-by-side hub) */}
      <section className="section" aria-labelledby="notices-heading">
        <div className="container hub-grid">
          <div>
            <div className="section-header-bar">
              <SectionHeading
                id="notices-heading"
                eyebrow={en.home.noticesEyebrow}
                title={en.home.noticesTitle}
              />
              <Link href="/notices" className="btn btn-outline-dark btn-sm">
                {en.home.viewAllNotices}
              </Link>
            </div>
            <div className="notice-ledger">
              {notices.map((notice) => (
                <NoticeRow key={notice.id} notice={notice} />
              ))}
            </div>
          </div>

          <aside aria-labelledby="events-heading">
            <SectionHeading
              id="events-heading"
              eyebrow={en.home.eventsEyebrow}
              title={en.home.eventsTitle}
            />
            <div className="events-timeline">
              {events.map((event) => (
                <article className="timeline-event" key={event.id}>
                  <span className="timeline-date">
                    {event.event_date.bs_formatted} BS · {event.event_date.ad_formatted}
                  </span>
                  <h3>
                    <Link href={`/news-events/${event.slug}`}>{event.title}</Link>
                  </h3>
                  <p>{event.summary}</p>
                </article>
              ))}
            </div>
            <div className="timeline-actions">
              <Link href="/news-events" className="btn btn-blue btn-sm">
                {en.home.viewAllEvents}
              </Link>
              <Link href="/calendar" className="btn btn-outline-dark btn-sm">
                {en.home.viewCalendar}
              </Link>
            </div>
          </aside>
        </div>
      </section>

      {/* 5. Deep Navy Atmospheric Gallery Mosaic */}
      <section className="section section-dark" aria-labelledby="gallery-heading">
        <div className="container">
          <div className="section-header-bar">
            <SectionHeading
              id="gallery-heading"
              eyebrow={en.home.galleryEyebrow}
              title={en.home.galleryTitle}
              subtitle={en.home.gallerySubtitle}
            />
            <Link href="/gallery" className="btn btn-outline-light btn-sm">
              {en.home.viewAllGallery}
            </Link>
          </div>
          <GalleryGrid photos={displayGallery} />
        </div>
      </section>

      {/* 6. Editorial Admissions Band (warm ivory, clean steps, no generic gradient box) */}
      {settings.admission_banner_active ? (
        <section className="section section-ivory" aria-labelledby="admission-cta-heading">
          <div className="container admissions-band">
            <div>
              <SectionHeading
                id="admission-cta-heading"
                eyebrow={en.home.admissionCtaEyebrow}
                title={en.home.admissionCtaTitle}
                subtitle={settings.admission_banner_text}
              />
              <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                <Link href="/admissions" className="btn btn-primary">
                  {en.home.admissionCtaPrimary}
                </Link>
                <Link href="/contact" className="btn btn-outline-dark">
                  {en.home.admissionCtaSecondary}
                </Link>
              </div>
            </div>

            <div className="admissions-steps">
              <div className="admissions-step">
                <strong>1. Submit an Enquiry</strong>
                <span>Share student details and applying grade online or at the school office.</span>
              </div>
              <div className="admissions-step">
                <strong>2. Campus Visit &amp; Interaction</strong>
                <span>Confirm eligibility, required documents, and official admission schedule.</span>
              </div>
              <div className="admissions-step">
                <strong>3. Complete Enrolment</strong>
                <span>Submit verified documents to join the upcoming academic session.</span>
              </div>
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}

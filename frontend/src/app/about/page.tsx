import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { PageHero } from "@/components/ui/PageHero";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getSiteBundle, getStaffMembers } from "@/lib/api";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "History, vision, mission, principal's message, and management committee of Vindhyaswori Adarsha Boarding School, Pokhara.",
};

export default async function AboutPage() {
  const [bundle, committee] = await Promise.all([
    getSiteBundle(),
    getStaffMembers("management_committee"),
  ]);
  const s = bundle.page_contents;
  const intro = s.about_intro;
  const history = s.about_history;
  const principal = s.about_principal_message;
  const pillars = [s.about_vision, s.about_mission, s.about_values].filter(Boolean);

  return (
    <>
      <PageHero title="About Our School" breadcrumbLabel="About Us" />

      {intro ? (
        <section id="introduction" className="section">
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
              <p className="editorial-photo-caption">{bundle.settings.address}</p>
            </div>
            <div>
              <SectionHeading eyebrow={intro.eyebrow} title={intro.title} />
              <div className="prose">
                {intro.body.split("\n\n").map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {history ? (
        <section id="history" className="section section-ivory">
          <div className="container">
            <SectionHeading eyebrow={history.eyebrow} title={history.title} />
            <div className="prose">
              {history.body.split("\n\n").map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {pillars.length > 0 ? (
        <section id="vision" className="section">
          <div className="container">
            <SectionHeading
              eyebrow="Guiding Principles"
              title="Vision, Mission & Core Values"
            />
            <ol className="pillars-list">
              {pillars.map((item, idx) => (
                <li className="pillar-row" key={item.section_key}>
                  <span className="pillar-num" aria-hidden="true">
                    0{idx + 1}
                  </span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      {principal ? (
        <section id="principal" className="section section-ivory">
          <div className="container editorial-split">
            <div>
              <SectionHeading eyebrow={principal.eyebrow} title={principal.title} />
              <div className="prose">
                {principal.body.split("\n\n").map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
                {principal.attribution ? (
                  <p style={{ fontWeight: 700, color: "var(--navy-deep)", marginTop: "1.25rem" }}>
                    — {principal.attribution}
                  </p>
                ) : null}
              </div>
            </div>
            {principal.image ? (
              <div className="editorial-photo-frame">
                <Image
                  src={principal.image}
                  alt={principal.image_alt || "Principal"}
                  width={900}
                  height={700}
                  sizes="(max-width: 1023px) 100vw, 45vw"
                />
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      <section id="committee" className="section">
        <div className="container">
          <div className="section-header-bar">
            <SectionHeading
              eyebrow="Governance"
              title="Management Committee"
              subtitle="School leadership and committee members guiding our institution."
            />
            <Link href="/faculty" className="btn btn-outline-dark btn-sm">
              View All Faculty &amp; Staff
            </Link>
          </div>

          <div className="staff-grid">
            {committee.map((member) => (
              <article className="staff-card" key={member.id}>
                <div className="staff-avatar" aria-hidden={!member.photo}>
                  {member.photo ? (
                    <Image
                      src={member.photo}
                      alt={member.photo_alt || member.full_name}
                      width={68}
                      height={68}
                    />
                  ) : (
                    member.full_name.replace(/[\[\]]/g, "").slice(0, 2).toUpperCase()
                  )}
                </div>
                <div className="staff-info">
                  <h3>{member.full_name}</h3>
                  <p className="staff-role">{member.role_title}</p>
                  {member.bio ? <p className="staff-meta">{member.bio}</p> : null}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

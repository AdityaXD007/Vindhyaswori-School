import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { PageHero } from "@/components/ui/PageHero";
import { SectionHeading } from "@/components/ui/SectionHeading";
import {
  getAcademicLevels,
  getExtracurricularActivities,
  getSiteBundle,
} from "@/lib/api";

export const metadata: Metadata = {
  title: "Academics",
  description:
    "Academic levels, curriculum overview, and extracurricular activities at Vindhyaswori Adarsha Boarding School.",
};

export default async function AcademicsPage() {
  const [bundle, levels, activities] = await Promise.all([
    getSiteBundle(),
    getAcademicLevels(),
    getExtracurricularActivities(),
  ]);
  const intro = bundle.page_contents.academics_intro;

  return (
    <>
      <PageHero title="Academics" breadcrumbLabel="Academics" />

      {intro ? (
        <section id="curriculum" className="section section-ivory">
          <div className="container">
            <SectionHeading eyebrow={intro.eyebrow} title={intro.title} />
            <div className="prose">
              {intro.body.split("\n\n").map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section id="levels" className="section">
        <div className="container">
          <SectionHeading
            eyebrow="Learning Pathways"
            title="Academic Levels Offered"
            subtitle="Structured progression supporting each student from foundational years to secondary completion."
          />

          <div className="editorial-rows">
            {levels.map((level, idx) => (
              <article
                key={level.id}
                id={level.slug}
                className={`editorial-row${idx % 2 === 1 ? " editorial-row-reverse" : ""}`}
              >
                <div className="editorial-row-media">
                  {level.image ? (
                    <Image
                      src={level.image}
                      alt={level.image_alt || level.name}
                      width={900}
                      height={600}
                      sizes="(max-width: 1023px) 100vw, 48vw"
                    />
                  ) : null}
                </div>
                <div className="editorial-row-content">
                  {level.grade_range ? <span className="tag">{level.grade_range}</span> : null}
                  <h3>{level.name}</h3>
                  <p>{level.summary}</p>
                  {level.curriculum_details ? <p>{level.curriculum_details}</p> : null}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="eca" className="section section-ivory">
        <div className="container">
          <div className="section-header-bar">
            <SectionHeading
              eyebrow="Beyond the Classroom"
              title="Extracurricular Activities (ECA)"
              subtitle="Sports, clubs, arts, and leadership programmes nurturing well-rounded students."
            />
            <Link href="/admissions" className="btn btn-primary btn-sm">
              Admission Enquiry
            </Link>
          </div>

          <ol className="pillars-list">
            {activities.map((activity, idx) => (
              <li className="pillar-row" key={activity.id}>
                <span className="pillar-num" aria-hidden="true">
                  0{idx + 1}
                </span>
                <div>
                  <span className="tag" style={{ marginBottom: "0.35rem" }}>
                    {activity.category_label}
                  </span>
                  <h3>{activity.title}</h3>
                  <p>{activity.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}

import type { Metadata } from "next";

import { AdmissionForm } from "@/components/forms/AdmissionForm";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getSiteBundle } from "@/lib/api";

export const metadata: Metadata = {
  title: "Admissions",
  description:
    "Admission process, required documents, and online admission enquiry form for Vindhyaswori Adarsha Boarding School.",
};

export default async function AdmissionsPage() {
  const bundle = await getSiteBundle();
  const process = bundle.page_contents.admissions_process;
  const requirements = bundle.page_contents.admissions_requirements;

  return (
    <>
      <PageHero title="Admissions" breadcrumbLabel="Admissions" />

      <section className="section">
        <div className="container split-panel">
          <div>
            {process ? (
              <div style={{ marginBottom: "2.25rem" }}>
                <SectionHeading eyebrow={process.eyebrow} title={process.title} />
                <div className="prose">
                  {process.body.split("\n\n").map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>
              </div>
            ) : null}

            {requirements ? (
              <div className="info-panel-dark">
                <span className="eyebrow">{requirements.eyebrow}</span>
                <h2>{requirements.title}</h2>
                {requirements.body.split("\n").map((line, idx) => (
                  <p key={idx}>{line}</p>
                ))}
                <ul className="info-detail-list">
                  <li>
                    <strong>Admissions Office</strong>
                    <span>{bundle.settings.address}</span>
                  </li>
                  {bundle.settings.phone_primary ? (
                    <li>
                      <strong>Phone</strong>
                      <span>
                        {bundle.settings.phone_primary}
                        {bundle.settings.phone_secondary
                          ? ` / ${bundle.settings.phone_secondary}`
                          : ""}
                      </span>
                    </li>
                  ) : null}
                </ul>
              </div>
            ) : null}
          </div>

          <AdmissionForm />
        </div>
      </section>
    </>
  );
}

import type { Metadata } from "next";

import { ContactForm } from "@/components/forms/ContactForm";
import { PageHero } from "@/components/ui/PageHero";
import { getSiteBundle } from "@/lib/api";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact Vindhyaswori Adarsha Boarding School in Mohariyatole, Pokhara-1, Kaski, Nepal.",
};

export default async function ContactPage() {
  const { settings } = await getSiteBundle();

  return (
    <>
      <PageHero title="Contact Us" breadcrumbLabel="Contact" />

      <section className="section">
        <div className="container">
          <div className="split-panel">
            <div className="info-panel-dark">
              <span className="eyebrow">School Office</span>
              <h2>{settings.school_name}</h2>
              <p>
                Reach out to our administrative office for admissions, academic enquiries, or
                general information.
              </p>

              <ul className="info-detail-list">
                <li>
                  <strong>Address</strong>
                  <span>{settings.address}</span>
                </li>
                {settings.phone_primary ? (
                  <li>
                    <strong>Phone</strong>
                    <span>
                      {settings.phone_primary}
                      {settings.phone_secondary ? ` · ${settings.phone_secondary}` : ""}
                    </span>
                  </li>
                ) : null}
                {settings.email ? (
                  <li>
                    <strong>Email</strong>
                    <a href={`mailto:${settings.email}`}>{settings.email}</a>
                  </li>
                ) : null}
                {settings.office_hours ? (
                  <li>
                    <strong>Office Hours</strong>
                    <span>{settings.office_hours}</span>
                  </li>
                ) : null}
              </ul>

              {(settings.facebook_url || settings.youtube_url || settings.instagram_url) ? (
                <div style={{ display: "flex", gap: "0.75rem", marginTop: "1.25rem", flexWrap: "wrap" }}>
                  {settings.facebook_url ? (
                    <a
                      href={settings.facebook_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-outline-light btn-sm"
                    >
                      Facebook
                    </a>
                  ) : null}
                  {settings.youtube_url ? (
                    <a
                      href={settings.youtube_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-outline-light btn-sm"
                    >
                      YouTube
                    </a>
                  ) : null}
                  {settings.instagram_url ? (
                    <a
                      href={settings.instagram_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-outline-light btn-sm"
                    >
                      Instagram
                    </a>
                  ) : null}
                </div>
              ) : null}
            </div>

            <ContactForm />
          </div>

          {settings.map_embed_url ? (
            <div className="map-frame">
              <iframe
                title={`Map showing ${settings.school_name}`}
                src={settings.map_embed_url}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          ) : null}
        </div>
      </section>
    </>
  );
}

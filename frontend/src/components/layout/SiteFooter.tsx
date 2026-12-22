import Image from "next/image";
import Link from "next/link";

import { en } from "@/i18n/en";
import type { SiteSettings } from "@/lib/types";

interface SiteFooterProps {
  settings: SiteSettings;
}

export function SiteFooter({ settings }: SiteFooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="brand">
              <span className="crest" aria-hidden={!settings.logo}>
                {settings.logo ? (
                  <Image
                    src={settings.logo}
                    alt={settings.logo_alt || settings.school_name}
                    width={56}
                    height={56}
                  />
                ) : (
                  "V"
                )}
              </span>
              <span className="brand-text">
                <span className="brand-name footer-brand-name">
                  {settings.school_name.toUpperCase()}
                </span>
                <span className="brand-tagline footer-brand-tagline">
                  {settings.address}
                </span>
              </span>
            </div>
            <p style={{ marginTop: "0.9rem" }}>
              Committed to providing a supportive learning environment that encourages
              knowledge, character, creativity, and responsible citizenship.
            </p>
          </div>

          <div>
            <h3>{en.footer.quickLinksTitle}</h3>
            <ul className="footer-links">
              <li>
                <Link href="/about">About Us</Link>
              </li>
              <li>
                <Link href="/academics">Academics</Link>
              </li>
              <li>
                <Link href="/facilities">Facilities</Link>
              </li>
              <li>
                <Link href="/admissions">Admissions</Link>
              </li>
              <li>
                <Link href="/faculty">Faculty &amp; Staff</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3>{en.footer.informationTitle}</h3>
            <ul className="footer-links">
              <li>
                <Link href="/notices">Latest Notices</Link>
              </li>
              <li>
                <Link href="/news-events">News &amp; Events</Link>
              </li>
              <li>
                <Link href="/calendar">Academic Calendar</Link>
              </li>
              <li>
                <Link href="/gallery">Gallery</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3>{en.footer.contactTitle}</h3>
            <p>{settings.address}</p>
            {settings.phone_primary ? <p>Phone: {settings.phone_primary}</p> : null}
            {settings.email ? <p>Email: {settings.email}</p> : null}
            {settings.office_hours ? <p>Hours: {settings.office_hours}</p> : null}
            <p style={{ marginTop: "0.75rem" }}>
              <Link href="/contact">{en.footer.contactLink}</Link>
            </p>
          </div>
        </div>

        <div className="copyright">
          © {year} {settings.school_name}. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

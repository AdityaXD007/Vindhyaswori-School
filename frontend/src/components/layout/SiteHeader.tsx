import Image from "next/image";
import Link from "next/link";

import type { SiteSettings } from "@/lib/types";

interface SiteHeaderProps {
  settings: SiteSettings;
}

export function SiteHeader({ settings }: SiteHeaderProps) {
  return (
    <header className="brand-row">
      <div className="container brand-inner">
        <Link className="brand" href="/">
          <span className="crest" aria-hidden={!settings.logo}>
            {settings.logo ? (
              <Image
                src={settings.logo}
                alt={settings.logo_alt || settings.school_name}
                width={58}
                height={58}
                priority
              />
            ) : (
              "V"
            )}
          </span>
          <span className="brand-text">
            <span className="brand-name">{settings.school_name}</span>
            {settings.tagline ? (
              <span className="brand-tagline">{settings.tagline}</span>
            ) : null}
          </span>
        </Link>

        <div className="quick-contact">
          {settings.phone_primary ? (
            <div className="quick-contact-item">
              <span className="quick-contact-label">Call Office</span>
              <span className="quick-contact-value">{settings.phone_primary}</span>
            </div>
          ) : null}
          {settings.email ? (
            <div className="quick-contact-item">
              <span className="quick-contact-label">Email</span>
              <span className="quick-contact-value">{settings.email}</span>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}

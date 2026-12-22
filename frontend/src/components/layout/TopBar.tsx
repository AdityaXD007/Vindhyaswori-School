import Link from "next/link";

import type { SiteSettings } from "@/lib/types";

interface TopBarProps {
  settings: SiteSettings;
}

export function TopBar({ settings }: TopBarProps) {
  return (
    <div className="topbar">
      <div className="container topbar-inner">
        <span>{settings.address}</span>
        <div className="topbar-right">
          {settings.phone_primary ? <span>{settings.phone_primary}</span> : null}
          {settings.email ? <span>{settings.email}</span> : null}
          <Link href="/admissions" className="topbar-cta">
            Admissions Enquiry →
          </Link>
        </div>
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import { DM_Sans, Playfair_Display } from "next/font/google";

import { BackToTop } from "@/components/layout/BackToTop";
import { Navbar } from "@/components/layout/Navbar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { TopBar } from "@/components/layout/TopBar";
import { en } from "@/i18n/en";
import { placeholderSiteBundle } from "@/lib/placeholder-data";

import "./globals.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-playfair-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Vindhyaswori Adarsha Boarding School | Pokhara, Nepal",
    template: "%s | Vindhyaswori Adarsha Boarding School",
  },
  description:
    "Official website of Vindhyaswori Adarsha Boarding School, Pokhara, Kaski, Nepal.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const { settings } = placeholderSiteBundle;

  return (
    <html
      lang={en.locale}
      className={`${dmSans.variable} ${playfairDisplay.variable}`}
    >
      <body>
        <SmoothScroll />
        <a href="#main-content" className="skip-link">
          {en.skipToContent}
        </a>
        <TopBar settings={settings} />
        <SiteHeader settings={settings} />
        <Navbar />
        <main id="main-content">{children}</main>
        <SiteFooter settings={settings} />
        <BackToTop />
      </body>
    </html>
  );
}

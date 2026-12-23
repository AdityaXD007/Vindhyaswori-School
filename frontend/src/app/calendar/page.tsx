import type { Metadata } from "next";

import { CalendarView } from "@/components/ui/CalendarView";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getCalendarEvents } from "@/lib/api";

export const metadata: Metadata = {
  title: "Academic Calendar",
  description:
    "Academic calendar with Bikram Sambat (BS) and AD dates for exams, holidays, and school events.",
};

export default async function CalendarPage() {
  const events = await getCalendarEvents();

  return (
    <>
      <PageHero title="Academic Calendar" breadcrumbLabel="Calendar" />

      <section className="section">
        <div className="container">
          <SectionHeading
            eyebrow="School Year Schedule"
            title="Academic Calendar (BS & AD)"
            subtitle="Click highlighted dates to view event details, or filter by exams, holidays, and meetings."
          />
          <CalendarView events={events} />
        </div>
      </section>
    </>
  );
}

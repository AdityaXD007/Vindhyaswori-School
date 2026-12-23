import type { Metadata } from "next";

import { PageHero } from "@/components/ui/PageHero";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { StaffDirectory } from "@/components/ui/StaffDirectory";
import { getStaffMembers } from "@/lib/api";

export const metadata: Metadata = {
  title: "Faculty & Staff",
  description:
    "Meet the leadership, management committee, teaching faculty, and administrative staff of Vindhyaswori Adarsha Boarding School.",
};

export default async function FacultyPage() {
  const members = await getStaffMembers();

  return (
    <>
      <PageHero title="Faculty & Staff" breadcrumbLabel="Faculty & Staff" />

      <section className="section">
        <div className="container">
          <SectionHeading
            eyebrow="Our People"
            title="Educators, Leadership & Administration"
            subtitle="Filter by group to view our leadership, management committee, teachers, and office staff."
          />
          <StaffDirectory members={members} />
        </div>
      </section>
    </>
  );
}

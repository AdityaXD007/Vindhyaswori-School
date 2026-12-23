import type { Metadata } from "next";
import Link from "next/link";

import { NoticeRow } from "@/components/ui/NoticeRow";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getNotices } from "@/lib/api";

export const metadata: Metadata = {
  title: "Notice Board",
  description:
    "Latest school notices, exam routines, holiday circulars, and admission announcements with BS and AD dates.",
};

const CATEGORIES = [
  { value: "all", label: "All Categories" },
  { value: "general", label: "General" },
  { value: "examination", label: "Examination" },
  { value: "holiday", label: "Holiday" },
  { value: "admission", label: "Admission" },
  { value: "events", label: "Events" },
];

interface NoticesPageProps {
  searchParams: Promise<{ category?: string; search?: string; page?: string }>;
}

export default async function NoticesPage({ searchParams }: NoticesPageProps) {
  const sp = await searchParams;
  const category = sp.category || "all";
  const search = sp.search || "";
  const page = Math.max(1, Number(sp.page) || 1);

  const data = await getNotices({ category, search, page });
  const hasPrev = Boolean(data.previous) || page > 1;
  const hasNext = Boolean(data.next);

  function buildPageHref(nextPage: number) {
    const qs = new URLSearchParams();
    if (category && category !== "all") qs.set("category", category);
    if (search) qs.set("search", search);
    if (nextPage > 1) qs.set("page", String(nextPage));
    const str = qs.toString();
    return str ? `/notices?${str}` : "/notices";
  }

  return (
    <>
      <PageHero title="Notice Board" breadcrumbLabel="Notices" />

      <section className="section">
        <div className="container">
          <SectionHeading
            eyebrow="Official Announcements"
            title="Latest School Notices"
            subtitle="Search by keyword or filter by category. All dates are shown in both Bikram Sambat (BS) and AD."
          />

          <form className="search-toolbar" method="get" action="/notices">
            <div className="field">
              <label htmlFor="notice-search">Search notices</label>
              <input
                id="notice-search"
                name="search"
                type="search"
                defaultValue={search}
                placeholder="Search by title or keyword..."
              />
            </div>

            <div className="field">
              <label htmlFor="notice-category">Category</label>
              <select id="notice-category" name="category" defaultValue={category}>
                {CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <button type="submit" className="btn btn-blue">
              Filter
            </button>
          </form>

          {data.results.length === 0 ? (
            <p style={{ color: "var(--muted)" }}>
              No notices matched your filter. Try clearing your search or choosing another category.
            </p>
          ) : (
            <div className="notice-ledger">
              {data.results.map((notice) => (
                <NoticeRow key={notice.id} notice={notice} />
              ))}
            </div>
          )}

          {hasPrev || hasNext ? (
            <nav className="pagination-bar" aria-label="Notice pagination">
              {hasPrev ? (
                <Link href={buildPageHref(page - 1)} className="btn btn-outline-dark btn-sm">
                  ← Previous
                </Link>
              ) : null}
              <span style={{ color: "var(--muted)", fontSize: "0.9rem" }}>Page {page}</span>
              {hasNext ? (
                <Link href={buildPageHref(page + 1)} className="btn btn-outline-dark btn-sm">
                  Next →
                </Link>
              ) : null}
            </nav>
          ) : null}
        </div>
      </section>
    </>
  );
}

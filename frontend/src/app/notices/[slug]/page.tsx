import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PageHero } from "@/components/ui/PageHero";
import { getNoticeBySlug } from "@/lib/api";

interface NoticeDetailProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: NoticeDetailProps): Promise<Metadata> {
  const { slug } = await params;
  const notice = await getNoticeBySlug(slug);
  if (!notice) return { title: "Notice Not Found" };
  return {
    title: notice.title,
    description: notice.summary || notice.title,
  };
}

export default async function NoticeDetailPage({ params }: NoticeDetailProps) {
  const { slug } = await params;
  const notice = await getNoticeBySlug(slug);
  if (!notice) notFound();

  const attachments = notice.attachments ?? [];

  return (
    <>
      <PageHero title={notice.title} breadcrumbLabel="Notice Details" />

      <section className="section">
        <div className="container prose">
          <div className="prose-meta">
            <span className="tag">{notice.category_label}</span>
            {notice.is_pinned ? <span className="tag tag-pinned">Pinned</span> : null}
            <span>
              Published: <strong>{notice.published_date.bs_formatted} BS</strong> (
              {notice.published_date.ad_formatted})
            </span>
          </div>

          {(notice.body || notice.summary).split("\n\n").map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}

          {attachments.length > 0 ? (
            <div className="attachments-box">
              <h3>Attachments ({attachments.length})</h3>
              <ul className="attachment-list">
                {attachments.map((att) => (
                  <li className="attachment-item" key={att.id}>
                    <div style={{ flex: "1 1 200px" }}>
                      <strong>{att.title}</strong>
                      {att.is_image ? (
                        <div style={{ marginTop: "0.75rem" }}>
                          <Image
                            src={att.file}
                            alt={att.title}
                            width={800}
                            height={600}
                            style={{ borderRadius: "6px" }}
                          />
                        </div>
                      ) : null}
                    </div>
                    <a
                      href={att.file}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-blue btn-sm"
                    >
                      {att.is_image ? "Open Image" : "Download PDF"}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div style={{ marginTop: "2rem" }}>
            <Link href="/notices" className="btn btn-outline-dark btn-sm">
              ← Back to Notice Board
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

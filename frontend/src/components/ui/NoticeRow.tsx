import Link from "next/link";

import { en } from "@/i18n/en";
import type { NoticeItem } from "@/lib/types";

interface NoticeRowProps {
  notice: NoticeItem;
}

export function NoticeRow({ notice }: NoticeRowProps) {
  const bsParts = notice.published_date.bs_formatted.split(" ");
  const bsMonth = bsParts[1] ?? "";
  const bsDay = bsParts[2] ?? "";

  return (
    <article className="notice-item">
      <div className="date-box" aria-label={`${notice.published_date.bs_formatted} BS, ${notice.published_date.ad_formatted}`}>
        <span className="date-box-day">{bsDay}</span>
        <span className="date-box-month">{bsMonth}</span>
        <span className="date-box-ad">{notice.published_date.ad_formatted}</span>
      </div>

      <div className="notice-body">
        <div className="notice-tags">
          <span className="tag">{notice.category_label}</span>
          {notice.is_pinned ? (
            <span className="tag tag-pinned">{en.home.pinnedLabel}</span>
          ) : null}
          {notice.attachment_count > 0 ? (
            <span className="tag">
              {notice.attachment_count === 1
                ? "1 Attachment"
                : `${notice.attachment_count} Attachments`}
            </span>
          ) : null}
        </div>
        <h3>
          <Link href={`/notices/${notice.slug}`}>{notice.title}</Link>
        </h3>
        {notice.summary ? <p>{notice.summary}</p> : null}
      </div>

      <div className="notice-action">
        <Link className="btn btn-blue" href={`/notices/${notice.slug}`}>
          {en.home.noticeDetails}
        </Link>
      </div>
    </article>
  );
}

import Link from "next/link";

import { PageHero } from "@/components/ui/PageHero";

export default function NotFound() {
  return (
    <>
      <PageHero title="Page Not Found" breadcrumbLabel="404" />
      <section className="section">
        <div className="container prose">
          <p>
            The page you are looking for may have been moved or removed. You can return to the
            home page or browse our latest notices below.
          </p>
          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginTop: "1.5rem" }}>
            <Link href="/" className="btn btn-blue">
              Go to Home
            </Link>
            <Link href="/notices" className="btn btn-outline-dark">
              Notice Board
            </Link>
            <Link href="/contact" className="btn btn-outline-dark">
              Contact Office
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

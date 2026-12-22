import Link from "next/link";

interface PageHeroProps {
  title: string;
  breadcrumbLabel: string;
}

export function PageHero({ title, breadcrumbLabel }: PageHeroProps) {
  return (
    <section className="page-hero">
      <div className="container">
        <h1>{title}</h1>
        <nav aria-label="Breadcrumb" className="breadcrumbs">
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{breadcrumbLabel}</span>
        </nav>
      </div>
    </section>
  );
}

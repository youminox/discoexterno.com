import Link from "next/link";
import { SITE_URL } from "@/lib/site";

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

export default function Breadcrumbs({ items }: { items: { name: string; href: string }[] }) {
  const full = [{ name: "Inicio", href: "/" }, ...items];
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: full.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${SITE_URL}${item.href}`,
    })),
  };

  return (
    <>
      <JsonLd data={schema} />
      <nav aria-label="Ruta de navegación" className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--muted)]">
        {full.map((item, idx) => {
          const isLast = idx === full.length - 1;
          return (
            <span key={item.href} className="inline-flex items-center gap-1.5">
              {idx > 0 && <span aria-hidden>/</span>}
              {isLast ? (
                <span className="font-semibold text-[#0b1220] line-clamp-1">{item.name}</span>
              ) : (
                <Link href={item.href} className="hover:text-[#0284c7] hover:underline">
                  {item.name}
                </Link>
              )}
            </span>
          );
        })}
      </nav>
    </>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import ArticleCard from "@/components/ArticleCard";
import Pagination from "@/components/Pagination";
import AdSenseUnit from "@/components/AdSenseUnit";
import { getCategories, getCategory, getCategoryPageSlice } from "@/lib/content";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export function generateStaticParams() {
  return getCategories().map((c) => ({ categoria: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ categoria: string }>;
}): Promise<Metadata> {
  const { categoria } = await params;
  const cat = getCategory(categoria);
  if (!cat) return {};
  const canonical = `${SITE_URL}/${cat.slug}/`;
  return {
    title: `${cat.name} — Guías y Comparativas Técnicas`,
    description: cat.intro,
    alternates: { canonical },
    openGraph: {
      type: "website",
      url: canonical,
      title: `${cat.name} | ${SITE_NAME}`,
      description: cat.intro,
      images: [{ url: `${SITE_URL}/img/og-default.webp`, width: 1200, height: 675, alt: cat.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${cat.name} | ${SITE_NAME}`,
      description: cat.intro,
      images: [`${SITE_URL}/img/og-default.webp`],
    },
  };
}

export default async function CategoryHubPage({
  params,
}: {
  params: Promise<{ categoria: string }>;
}) {
  const { categoria } = await params;
  const cat = getCategory(categoria);
  if (!cat) notFound();

  const { items, total, totalPages, currentPage } = getCategoryPageSlice(cat.slug, 1);

  return (
    <>
      <Header />
      <main className="pt-[68px]">
        <section className="border-b border-[var(--line)] bg-gradient-to-b from-[#f0f7ff] to-white py-12">
          <div className="wrap">
            <Breadcrumbs items={[{ name: cat.name, href: `/${cat.slug}/` }]} />
            <div className="mt-5 flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-2xl shadow-xs ring-1 ring-slate-200">
                {cat.icon}
              </span>
              <p className="eyebrow">
                Hub Especializado · {total} guías activas
              </p>
            </div>
            <h1 className="mt-3 font-display text-3xl font-extrabold text-[#0b1220] sm:text-5xl">{cat.name}</h1>
            <p className="mt-3 max-w-3xl text-base leading-relaxed text-[var(--muted)]">{cat.intro}</p>
          </div>
        </section>

        <section className="py-12">
          <div className="wrap">
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((art) => (
                <ArticleCard key={art.path} article={art} categoryName={cat.short} />
              ))}
            </div>
            <AdSenseUnit slot="5366266691" format="auto" className="my-10 overflow-hidden" />
            <Pagination basePath={`/${cat.slug}/`} currentPage={currentPage} totalPages={totalPages} />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

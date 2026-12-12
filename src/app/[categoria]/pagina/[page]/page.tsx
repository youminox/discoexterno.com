import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import ArticleCard from "@/components/ArticleCard";
import Pagination from "@/components/Pagination";
import { getCategories, getCategory, getCategoryPageCount, getCategoryPageSlice } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

export const revalidate = 86400;
export const dynamicParams = true;

export function generateStaticParams() {
  const params: { categoria: string; page: string }[] = [];
  for (const cat of getCategories()) {
    const pages = getCategoryPageCount(cat.slug);
    for (let p = 2; p <= pages; p++) {
      params.push({ categoria: cat.slug, page: String(p) });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ categoria: string; page: string }>;
}): Promise<Metadata> {
  const { categoria, page } = await params;
  const cat = getCategory(categoria);
  const p = Number(page);
  if (!cat || !Number.isInteger(p) || p < 2) return {};
  const canonical = `${SITE_URL}/${cat.slug}/pagina/${p}/`;
  return {
    title: `${cat.name} — Página ${p}`,
    description: `${cat.intro} Página ${p} del archivo técnico.`,
    alternates: { canonical },
    robots: { index: true, follow: true },
  };
}

export default async function CategoryPaginatedPage({
  params,
}: {
  params: Promise<{ categoria: string; page: string }>;
}) {
  const { categoria, page } = await params;
  const cat = getCategory(categoria);
  const p = Number(page);
  if (!cat || !Number.isInteger(p) || p < 1) notFound();
  if (p === 1) redirect(`/${cat.slug}/`);

  const { items, total, totalPages, currentPage } = getCategoryPageSlice(cat.slug, p);
  if (p > totalPages) notFound();

  return (
    <>
      <Header />
      <main className="pt-[68px]">
        <section className="border-b border-[var(--line)] bg-gradient-to-b from-[#f0f7ff] to-white py-10">
          <div className="wrap">
            <Breadcrumbs
              items={[
                { name: cat.name, href: `/${cat.slug}/` },
                { name: `Página ${currentPage}`, href: `/${cat.slug}/pagina/${currentPage}/` },
              ]}
            />
            <p className="eyebrow mt-4">
              {total} guías activas · Página {currentPage} de {totalPages}
            </p>
            <h1 className="mt-2 font-display text-3xl font-extrabold text-[#0b1220] sm:text-4xl">
              {cat.name} — Página {currentPage}
            </h1>
          </div>
        </section>

        <section className="py-12">
          <div className="wrap">
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((art) => (
                <ArticleCard key={art.path} article={art} categoryName={cat.short} />
              ))}
            </div>
            <Pagination basePath={`/${cat.slug}/`} currentPage={currentPage} totalPages={totalPages} />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

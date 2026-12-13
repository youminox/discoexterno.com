import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ClientEffects from "@/components/ClientEffects";
import ArticleCard from "@/components/ArticleCard";
import Hero from "@/components/home/Hero";
import StorageCalculator from "@/components/home/StorageCalculator";
import InterfaceSlider from "@/components/home/InterfaceSlider";
import {
  getCategories,
  getFeaturedVisualArticles,
  getHomeRecentArticles,
  getPublishedArticles,
  getPublishedByCategory,
} from "@/lib/content";
import { SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  alternates: { canonical: `${SITE_URL}/` },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: `${SITE_URL}/`,
    siteName: SITE_NAME,
    title: `${SITE_NAME} — Guías Técnicas y Comparativas de Almacenamiento Externo`,
    description: SITE_TAGLINE,
    images: [
      {
        url: `${SITE_URL}/img/og-default.webp`,
        width: 1200,
        height: 675,
        alt: `${SITE_NAME} — SSD Externos, HDD, Consolas, Mac y NAS`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — SSD Externos, Discos Duros HDD, Consolas y NAS`,
    description: SITE_TAGLINE,
    images: [`${SITE_URL}/img/og-default.webp`],
  },
};

export default function HomePage() {
  const categories = getCategories();
  const published = getPublishedArticles();
  const featuredVisual = getFeaturedVisualArticles(20);
  const recent = getHomeRecentArticles(9);
  const catNameBySlug = new Map(categories.map((c) => [c.slug, c.short]));

  return (
    <>
      <Header />
      <main>
        <Hero totalPublished={published.length} featuredCount={featuredVisual.length} />

        {/* Mandatory Featured Visual Gallery (20 Day-1 Transactional Articles with Verified Photography <100 KB) */}
        <section id="galeria-comparativas" className="scroll-mt-24 py-16">
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-3xl">
                <p className="eyebrow">Comparativas Destacadas con Análisis Técnico</p>
                <h2 className="section-title mt-2 text-[#0b1220]">
                  Guías de Compra de Almacenamiento Externo Verificadas
                </h2>
                <p className="mt-2.5 text-base text-[var(--muted)]">
                  Selección principal de SSD externos portátiles, discos duros HDD por capacidad, unidades para PS5/Xbox,
                  carcasas NVMe USB4 y servidores NAS evaluados por rendimiento real.
                </p>
              </div>
              <Link href="/ssd-externos/" className="btn btn-ghost px-5 py-2.5 text-xs">
                Explorar todos los SSD →
              </Link>
            </div>

            <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredVisual.map((art) => (
                <Link
                  key={art.path}
                  href={art.path}
                  className="reveal group flex flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-white shadow-xs transition duration-200 hover:-translate-y-1 hover:border-[#0284c7] hover:shadow-xl"
                >
                  {art.image && (
                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0b1220]">
                      <Image
                        src={art.image.src}
                        alt={art.image.alt || art.title}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 280px"
                        className="object-cover transition duration-300 group-hover:scale-[1.04]"
                      />
                      <span className="absolute left-2.5 top-2.5 rounded-full bg-[#0b1220]/85 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#67e8f9] backdrop-blur-xs">
                        {catNameBySlug.get(art.category) || art.category}
                      </span>
                    </div>
                  )}
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <h3 className="font-display text-base font-extrabold leading-snug text-[#0b1220] group-hover:text-[#0284c7]">
                      {art.title}
                    </h3>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#0284c7]">
                      Ver comparativa →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Interactive Storage & Format Calculator */}
        <StorageCalculator />

        {/* 7 Semantic Silos Explorer */}
        <section className="py-16">
          <div className="wrap">
            <div className="max-w-3xl">
              <p className="eyebrow">Arquitectura Especializada</p>
              <h2 className="section-title mt-2 text-[#0b1220]">Explora los 7 Silos de DiscoExterno.com</h2>
              <p className="mt-2.5 text-base text-[var(--muted)]">
                Cada categoría agrupa comparativas comerciales y tutoriales técnicos sin contenido duplicado, accesibles
                con paginación limpia.
              </p>
            </div>

            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {categories.map((cat) => {
                const count = getPublishedByCategory(cat.slug).length;
                return (
                  <Link
                    key={cat.slug}
                    href={`/${cat.slug}/`}
                    className="reveal group flex flex-col justify-between rounded-2xl border border-[var(--line)] bg-white p-6 transition hover:-translate-y-0.5 hover:border-[#0284c7] hover:shadow-lg"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#f0f7ff] text-2xl">
                          {cat.icon}
                        </span>
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-extrabold text-[#334155]">
                          {count} guías
                        </span>
                      </div>
                      <h3 className="mt-4 font-display text-lg font-extrabold text-[#0b1220] group-hover:text-[#0284c7]">
                        {cat.name}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">{cat.intro}</p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-[#0284c7]">
                      Entrar al Hub →
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* Interactive USB / Thunderbolt Speed Comparison Slider */}
        <InterfaceSlider />

        {/* Recent Diverse Guides Across All 7 Silos */}
        <section className="border-t border-[var(--line)] bg-[#f8fafc] py-16">
          <div className="wrap">
            <div className="max-w-3xl">
              <p className="eyebrow">Guías y Soluciones Recientes</p>
              <h2 className="section-title mt-2 text-[#0b1220]">Diagnóstico, Formateo y Análisis Destacados</h2>
            </div>

            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {recent.map((art) => (
                <ArticleCard key={art.path} article={art} categoryName={catNameBySlug.get(art.category)} />
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <ClientEffects />
    </>
  );
}

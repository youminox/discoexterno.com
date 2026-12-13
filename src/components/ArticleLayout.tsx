import Image from "next/image";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs, { JsonLd } from "@/components/Breadcrumbs";
import ReadingProgress from "@/components/ReadingProgress";
import ClientEffects from "@/components/ClientEffects";
import ArticleCard from "@/components/ArticleCard";
import AmazonAffiliateBox from "@/components/AmazonAffiliateBox";
import AdSenseUnit from "@/components/AdSenseUnit";
import OpenChatButton from "@/components/OpenChatButton";
import {
  formatDateEs,
  type ArticleDoc,
  type ArticleIndexEntry,
  type Category,
} from "@/lib/content";
import { AUTHOR_NAME, AUTHOR_ROLE, LEGAL_LOCATION, LEGAL_OWNER, SITE_URL } from "@/lib/site";

export default function ArticleLayout({
  article,
  category,
  related,
  published,
}: {
  article: ArticleDoc;
  category: Category;
  related: ArticleIndexEntry[];
  published: boolean;
}) {
  const url = `${SITE_URL}${article.path}`;
  const toc = article.toc || [];
  const hasImage = Boolean(article.image?.src);
  const isTransactional = article.type === "transactional";
  const products = article.products || [];

  const graph: Record<string, unknown>[] = [
    {
      "@type": "Article",
      "@id": `${url}#article`,
      headline: article.title,
      description: article.metaDescription,
      image: hasImage && article.image ? `${SITE_URL}${article.image.src}` : `${SITE_URL}/img/og-default.webp`,
      inLanguage: "es",
      datePublished: article.datePublished,
      dateModified: article.dateModified,
      author: { "@id": `${SITE_URL}/#author` },
      publisher: { "@id": `${SITE_URL}/#org` },
      mainEntityOfPage: url,
      articleSection: category.name,
    },
  ];

  if (article.faqs && article.faqs.length > 0) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      mainEntity: article.faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    });
  }

  if (isTransactional && products.length > 0) {
    graph.push({
      "@type": "ItemList",
      "@id": `${url}#itemlist`,
      name: article.title,
      numberOfItems: products.length,
      itemListElement: products.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: p.name,
      })),
    });
  }

  return (
    <>
      <ReadingProgress />
      <Header />
      <JsonLd data={{ "@context": "https://schema.org", "@graph": graph }} />
      <main className="pt-[68px]">
        {/* Hero Header — Dual Variant (With Verified Image vs Editorial Tech Typographic Header) */}
        <section className="relative overflow-hidden border-b border-[var(--line)] bg-gradient-to-b from-[#f0f7ff] via-white to-white">
          <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#4f46e5]/8 blur-3xl" />
          <div className="pointer-events-none absolute -left-36 top-20 h-80 w-80 rounded-full bg-[#0284c7]/10 blur-3xl" />

          <div className="wrap relative pb-10 pt-8">
            <Breadcrumbs
              items={[
                { name: category.name, href: `/${category.slug}/` },
                { name: article.title, href: article.path },
              ]}
            />

            {!published && (
              <div className="mt-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-900">
                Artículo programado en bóveda ISR para publicación automática el {formatDateEs(article.releaseAt)} (
                <code>noindex, follow</code> hasta su fecha de liberación).
              </div>
            )}

            <div className={`mt-6 grid items-center gap-10 ${hasImage ? "lg:grid-cols-[1.15fr_1fr]" : ""}`}>
              <div className={hasImage ? "" : "max-w-4xl"}>
                <div className="flex flex-wrap items-center gap-2.5">
                  <Link href={`/${category.slug}/`} className="eyebrow hover:underline">
                    {category.name}
                  </Link>
                  <span className="rounded-full border border-sky-200 bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#0369a1]">
                    {isTransactional ? "Comparativa y Guía de Compra" : "Guía Técnica de Almacenamiento"}
                  </span>
                </div>

                <h1 className="mt-3 font-display text-[2rem] font-extrabold leading-[1.07] text-[#0b1220] sm:text-5xl">
                  {article.title}
                </h1>

                <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[var(--muted)]">
                  <span>
                    Revisado por{" "}
                    <Link href="/sobre-nosotros/" className="font-semibold text-[#0b1220] hover:text-[#0284c7]">
                      {AUTHOR_NAME}
                    </Link>
                  </span>
                  <span aria-hidden>·</span>
                  <time dateTime={article.dateModified}>Actualizado el {formatDateEs(article.dateModified)}</time>
                  <span aria-hidden>·</span>
                  <span>{article.readingMinutes} min de lectura</span>
                </div>

                {/* Caja de Veredicto / Respuesta Directa (Featured Snippet + Retención) */}
                <div className="mt-6 rounded-2xl border-l-4 border-[#06b6d4] bg-white p-5 shadow-[0_12px_36px_-24px_rgba(11,18,32,0.35)]">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#0284c7]">
                    {isTransactional ? "Veredicto rápido de compra" : "Respuesta directa"}
                  </p>
                  <p className="mt-1.5 text-[1.02rem] leading-relaxed text-[#0b1220]">{article.quickAnswer}</p>
                  {article.keyPoints && article.keyPoints.length > 0 && (
                    <ul className="mt-3 grid gap-1.5 border-t border-[var(--line)] pt-3 text-sm text-[#334155]">
                      {article.keyPoints.map((kp) => (
                        <li key={kp} className="flex items-start gap-2">
                          <span className="font-extrabold text-[#0284c7]">✓</span>
                          <span>{kp}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {hasImage && article.image && (
                <div className="relative aspect-[16/9] overflow-hidden rounded-3xl border border-[var(--line)] bg-[#0b1220] shadow-2xl">
                  <Image
                    src={article.image.src}
                    alt={article.image.alt || article.title}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 560px"
                    className="object-cover"
                  />
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Main Content Grid + Sticky Sidebar */}
        <div className="wrap grid grid-cols-1 gap-12 py-10 lg:grid-cols-[minmax(0,1fr)_310px]">
          <article className="min-w-0">
            {/* Mobile TOC */}
            {toc.length > 1 && (
              <details className="mb-7 rounded-2xl border border-[var(--line)] bg-[#f8fafc] p-4 text-sm lg:hidden">
                <summary className="cursor-pointer font-display font-bold text-[#0b1220]">
                  Tabla de contenidos ({toc.length} secciones)
                </summary>
                <ol className="mt-3 space-y-2">
                  {toc.map((h) => (
                    <li key={h.id}>
                      <a href={`#${h.id}`} className="text-[#0369a1] hover:underline">
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ol>
              </details>
            )}

            {/* Top Comparison Table for Transactional Reviews */}
            {article.comparison && article.comparison.rows.length > 0 && (
              <section className="mb-8">
                <h2 className="font-display text-2xl font-extrabold text-[#0b1220]">
                  Tabla Comparativa Técnica Rápida
                </h2>
                <div className="de-table-outer">
                  <p className="de-table-hint" aria-hidden="true">
                    Desliza la tabla →
                  </p>
                  <div className="de-table-wrap">
                    <table>
                      <thead>
                        <tr>
                          {article.comparison.columns.map((col) => (
                            <th key={col}>{col}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {article.comparison.rows.map((row, rIdx) => (
                          <tr key={rIdx}>
                            {row.map((cell, cIdx) => (
                              <td key={cIdx} className={cIdx === 0 ? "font-bold text-[#0b1220]" : ""}>
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </section>
            )}

            {/* Inline Top Amazon Card */}
            {products.length > 0 && <AmazonAffiliateBox variant="inline" products={products} />}

            {/* High-Viewability Verified In-Article AdSense Unit (5970091293) */}
            {published && <AdSenseUnit slot="5970091293" format="in-article" />}

            {/* Main Article HTML Body */}
            <div className="prose-de" dangerouslySetInnerHTML={{ __html: article.html }} />

            {/* Data Safety 3-2-1 Callout */}
            <aside className="my-9 rounded-2xl border border-amber-300/70 bg-amber-50/75 p-5 text-sm text-amber-950">
              <p className="font-display text-sm font-extrabold uppercase tracking-wider text-amber-900">
                🛡️ Regla de Seguridad de Datos 3-2-1
              </p>
              <p className="mt-1.5 leading-relaxed">
                Ningún disco externo (sea SSD NVMe o HDD mecánico) es inmune a fallos eléctricos, golpes o errores de
                formato. Mantén siempre <strong>3 copias</strong> de tus archivos irremplazables en{" "}
                <strong>2 soportes físicos diferentes</strong> y conserva al menos <strong>1 copia fuera de casa</strong>{" "}
                o en nube cifrada antes de formatear o reparticionar.
              </p>
            </aside>

            {/* Full Amazon Product Showcase */}
            {products.length > 0 && (
              <AmazonAffiliateBox
                variant="showcase"
                sectionTitle={
                  isTransactional ? "Análisis y Enlaces Directos en Amazon" : "Unidades y Accesorios Recomendados"
                }
                products={products}
              />
            )}

            {/* Verified Responsive Display AdSense Unit (5366266691) in High Dwell-Time Zone */}
            {published && <AdSenseUnit slot="5366266691" format="auto" />}

            {/* Collapsible FAQs */}
            {article.faqs && article.faqs.length > 0 && (
              <section className="my-10 rounded-3xl border border-[var(--line)] bg-[#f8fafc] p-6 sm:p-8">
                <p className="eyebrow">Preguntas Frecuentes</p>
                <h2 className="mt-2 font-display text-2xl font-extrabold text-[#0b1220]">
                  Dudas habituales antes de elegir o configurar
                </h2>
                <div className="mt-5 divide-y divide-[var(--line)]">
                  {article.faqs.map((faq, idx) => (
                    <details key={idx} className="group py-4" open={idx === 0}>
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-base font-bold text-[#0b1220]">
                        <span>{faq.q}</span>
                        <span className="text-xl text-[#0284c7] transition group-open:rotate-45">+</span>
                      </summary>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#334155]">{faq.a}</p>
                    </details>
                  ))}
                </div>
              </section>
            )}

            {/* E-E-A-T Author & Editorial Transparency Card */}
            <section className="mt-10 rounded-2xl border border-[var(--line)] bg-white p-5 sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#0284c7]">
                    Metodología Editorial E-E-A-T
                  </p>
                  <p className="mt-1 font-display text-lg font-extrabold text-[#0b1220]">{AUTHOR_NAME}</p>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
                    {AUTHOR_ROLE}. Evaluamos velocidades secuenciales y sostenidas en MB/s, memorias NAND TLC frente a
                    QLC, grabación magnética CMR frente a SMR y seguridad de datos. Titularidad de {LEGAL_OWNER} (
                    {LEGAL_LOCATION}).
                  </p>
                </div>
                <Link href="/sobre-nosotros/" className="btn btn-ghost shrink-0 px-4 py-2 text-xs">
                  Cómo evaluamos →
                </Link>
              </div>
            </section>
          </article>

          {/* Sticky Sidebar */}
          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            {toc.length > 1 && (
              <div className="hidden rounded-2xl border border-[var(--line)] bg-[#f8fafc] p-5 lg:block">
                <p className="font-display text-xs font-extrabold uppercase tracking-wider text-[#0369a1]">
                  En esta guía
                </p>
                <ol className="mt-3 space-y-2 text-xs leading-snug">
                  {toc.map((h) => (
                    <li key={h.id}>
                      <a href={`#${h.id}`} className="font-medium text-[#334155] transition hover:text-[#0284c7]">
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {products.length > 0 && <AmazonAffiliateBox variant="sidebar" products={products} />}

            <div className="rounded-2xl border border-sky-200 bg-gradient-to-br from-[#0b1220] to-[#0c2744] p-5 text-white">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#38bdf8]">Asesoría Técnica IA</p>
              <p className="mt-1.5 font-display text-lg font-extrabold leading-snug">
                ¿Dudas entre SSD, HDD o formato?
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                Pregunta gratis a nuestro asistente de almacenamiento sobre compatibilidad exacta con tu equipo,
                consola o puerto USB.
              </p>
              <div className="mt-4">
                <OpenChatButton label="Abrir Asesor IA →" className="btn btn-electric w-full py-2.5 text-xs" />
              </div>
            </div>
          </aside>
        </div>

        {/* Related Articles (Temporally Safe) */}
        {related.length > 0 && (
          <section className="border-t border-[var(--line)] bg-[#f8fafc] py-14">
            <div className="wrap">
              <p className="eyebrow">Seguir Leyendo</p>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-[#0b1220] sm:text-3xl">
                Guías relacionadas en {category.name}
              </h2>
              <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {related.map((rel) => (
                  <ArticleCard key={rel.path} article={rel} categoryName={category.short} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Internal Crawl-Accelerator Hub & Flagship Bridge */}
        <section className="border-t border-[var(--line)] bg-white py-10">
          <div className="wrap">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-display text-xs font-extrabold uppercase tracking-wider text-[#0369a1]">
                Explorar Hubs y Comparativas Clave
              </p>
              <Link href="/" className="text-xs font-bold text-[#0284c7] hover:underline">
                Calculadora de Capacidad y Formato →
              </Link>
            </div>
            <div className="mt-3.5 flex flex-wrap gap-2">
              {[
                { href: "/ssd-externos/", label: "⚡ SSD Externos" },
                { href: "/hdd-externos/", label: "💾 HDD Externos" },
                { href: "/consolas/", label: "🎮 Consolas PS5/PS4/Xbox" },
                { href: "/mac-y-creadores/", label: "🎬 Mac y Creadores" },
                { href: "/carcasas-y-docking/", label: "🔌 Carcasas NVMe" },
                { href: "/nas-y-backups/", label: "🛡️ NAS y Backups" },
                { href: "/formateo-y-soluciones/", label: "🛠️ Formateo y Errores" },
              ].map((hub) => (
                <Link
                  key={hub.href}
                  href={hub.href}
                  className="rounded-full border border-[var(--line)] bg-[#f8fafc] px-3 py-1 text-xs font-bold text-[#0b1220] transition hover:border-[#0284c7] hover:bg-[#f0f7ff] hover:text-[#0284c7]"
                >
                  {hub.label}
                </Link>
              ))}
            </div>
            <div className="mt-4 grid gap-2 text-xs sm:grid-cols-2 lg:grid-cols-3">
              {[
                { href: "/ssd-externos/mejores-ssd-externos-portatiles-calidad-precio/", label: "Mejores SSD Externos Portátiles Calidad-Precio" },
                { href: "/ssd-externos/mejores-ssd-externos-usb4-thunderbolt-4/", label: "Mejores SSD Externos USB4 y Thunderbolt 4 (40 Gbps)" },
                { href: "/hdd-externos/mejores-discos-duros-externos-4tb-y-5tb-portatiles/", label: "Mejores Discos Duros Externos de 4 TB y 5 TB" },
                { href: "/consolas/mejores-discos-duros-y-ssd-externos-para-ps5/", label: "Mejores Discos Duros y SSD Externos para PS5" },
                { href: "/mac-y-creadores/mejores-ssd-externos-magsafe-prores-4k-iphone-pro/", label: "Mejores SSD MagSafe para ProRes 4K en iPhone Pro" },
                { href: "/nas-y-backups/mejores-servidores-nas-domesticos-2-y-4-bahias/", label: "Mejores Servidores NAS Domésticos de 2 y 4 Bahías" },
              ].map((g) => (
                <Link key={g.href} href={g.href} className="font-semibold text-[#334155] hover:text-[#0284c7] hover:underline">
                  → {g.label}
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
      {isTransactional && products.length > 0 && <AmazonAffiliateBox variant="mobile-sticky" products={products} />}
      <Footer />
      <ClientEffects />
    </>
  );
}

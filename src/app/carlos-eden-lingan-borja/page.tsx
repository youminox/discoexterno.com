import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import { LEGAL_LOCATION, SITE_NAME, SITE_URL } from "@/lib/site";

const CANONICAL = `${SITE_URL}/carlos-eden-lingan-borja/`;

export const metadata: Metadata = {
  title: "Carlos Eden Lingan Borja (Charlie Lingan) — Titular de DiscoExterno.com",
  description:
    "Declaración oficial de propiedad legal de DiscoExterno.com a nombre de Carlos Eden Lingan Borja (Charlie Lingan): rigor en SSD/HDD externos, trayectoria con You Minox, Venzzio y Proflimsa, y contacto.",
  alternates: { canonical: CANONICAL },
  openGraph: {
    type: "profile",
    locale: "es_ES",
    url: CANONICAL,
    siteName: SITE_NAME,
    title: "Carlos Eden Lingan Borja (Charlie Lingan) | DiscoExterno.com",
    description:
      "Titularidad verificada, propósito técnico en almacenamiento externo y contacto oficial de DiscoExterno.com.",
  },
};

const profileSchema = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  "@id": `${CANONICAL}#profilepage`,
  url: CANONICAL,
  name: "Carlos Eden Lingan Borja (Charlie Lingan) — Titular de DiscoExterno.com",
  inLanguage: "es",
  isPartOf: {
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: SITE_NAME,
    url: `${SITE_URL}/`,
  },
  mainEntity: {
    "@type": "Person",
    "@id": `${SITE_URL}/#author`,
    name: "Carlos Eden Lingan Borja",
    alternateName: "Charlie Lingan",
    email: "info@charlielingan.com",
    url: "https://charlielingan.com",
    sameAs: ["https://charlielingan.com"],
    jobTitle: "Propietario Legal, Fundador y Director Editorial",
    description:
      "Emprendedor digital y director editorial de DiscoExterno.com, especializado en evaluaciones técnicas de SSD portátiles, HDD externos y sistemas de respaldo.",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Lima",
      addressCountry: "PE",
    },
    affiliation: [
      { "@type": "Organization", name: "You Minox" },
      { "@type": "Organization", name: "Venzzio" },
      { "@type": "Organization", name: "Proflimsa" },
    ],
  },
};

export default function CarlosEdenLinganBorjaPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profileSchema) }}
      />
      <Header />
      <main className="pt-[68px]">
        {/* Layout Variant 1: Tech Hero Band + Structured Bento Stack */}
        <section className="hero py-14 sm:py-18">
          <div className="wrap max-w-5xl">
            <div className="text-slate-300 [&_a]:text-slate-300 [&_a:hover]:text-[#38bdf8] [&_span]:text-slate-400">
              <Breadcrumbs
                items={[
                  {
                    name: "Carlos Eden Lingan Borja",
                    href: "/carlos-eden-lingan-borja/",
                  },
                ]}
              />
            </div>

            <div className="mt-7 max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#38bdf8]/30 bg-[#0284c7]/20 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.14em] text-[#67e8f9]">
                <span className="h-2 w-2 rounded-full bg-[#22d3ee]" />
                Titularidad Oficial · DiscoExterno.com
              </span>
              <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
                CARLOS EDEN LINGAN BORJA
              </h1>
              <div className="mt-2 font-display text-xl font-bold text-[#38bdf8] sm:text-2xl">
                Más conocido como Charlie Lingan
              </div>
              <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
                Fundador, propietario legal y director editorial de{" "}
                <strong className="text-white">DiscoExterno.com</strong>. Publicamos esta ficha de
                transparencia para acreditar la autoría responsable de nuestras comparativas de
                hardware de almacenamiento externo bajo las directrices{" "}
                <strong className="text-white">E-E-A-T de Google</strong>, las políticas de{" "}
                <strong className="text-white">Google AdSense</strong> y el{" "}
                <strong className="text-white">Acuerdo Operativo de Amazon Afiliados</strong>.
              </p>
            </div>

            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/12 bg-white/[0.06] px-4 py-3.5 backdrop-blur-sm">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#67e8f9]">
                  Titular Jurídico
                </div>
                <div className="mt-1 font-display text-sm font-bold text-white">
                  CARLOS EDEN LINGAN BORJA
                </div>
                <div className="text-xs text-slate-300">{LEGAL_LOCATION}</div>
              </div>
              <div className="rounded-2xl border border-white/12 bg-white/[0.06] px-4 py-3.5 backdrop-blur-sm">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#67e8f9]">
                  Especialidad del Portal
                </div>
                <div className="mt-1 font-display text-sm font-bold text-white">
                  SSD NVMe, HDD CMR y NAS
                </div>
                <div className="text-xs text-slate-300">
                  Pruebas MB/s, PC, Mac, PS5 y Xbox
                </div>
              </div>
              <div className="rounded-2xl border border-white/12 bg-white/[0.06] px-4 py-3.5 backdrop-blur-sm">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#67e8f9]">
                  Correo del Propietario
                </div>
                <a
                  href="mailto:info@charlielingan.com"
                  className="mt-1 inline-block font-display text-sm font-bold text-white underline decoration-[#38bdf8]/50 underline-offset-4 hover:text-[#67e8f9]"
                >
                  info@charlielingan.com
                </a>
                <div className="text-xs text-slate-300">
                  Redacción técnica y contacto legal
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 1: Ownership Identity & Real Technical Purpose */}
        <section className="py-12 sm:py-16">
          <div className="wrap max-w-5xl space-y-8">
            <div className="grid gap-6 md:grid-cols-2">
              <article className="rounded-3xl border border-[var(--line)] bg-white p-7 shadow-sm">
                <div className="eyebrow">Responsabilidad Editorial</div>
                <h2 className="mt-2.5 font-display text-2xl font-extrabold text-[#0b1220]">
                  Quién responde por cada análisis técnico y comparativa de DiscoExterno.com
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#334155] sm:text-base">
                  El dominio <strong>discoexterno.com</strong> pertenece en su totalidad a{" "}
                  <strong>CARLOS EDEN LINGAN BORJA, más conocido como Charlie Lingan</strong>,
                  quien dirige la línea editorial, supervisa los criterios de evaluación y asume la
                  titularidad legal de cada guía de almacenamiento, diagnóstico de formateo y tabla
                  comparativa del sitio.
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#334155] sm:text-base">
                  Cuando un lector busca resguardar años de fotografías, proyectos de vídeo 4K o
                  bibliotecas enteras de consola, necesita saber con claridad quién firma las
                  recomendaciones. Por eso operamos con plena transparencia alineada a{" "}
                  <strong>Google AdSense</strong>, el{" "}
                  <strong>Acuerdo Operativo de Amazon Afiliados</strong> y los estándares{" "}
                  <strong>E-E-A-T</strong> de experiencia, rigor y fiabilidad.
                </p>
              </article>

              <article className="rounded-3xl border border-[var(--line)] bg-[#f8fafc] p-7 shadow-sm">
                <div className="eyebrow">Propósito Técnico</div>
                <h2 className="mt-2.5 font-display text-2xl font-extrabold text-[#0b1220]">
                  Velocidades sostenidas en MB/s, TLC vs. QLC y copias de seguridad sin marketing
                  engañoso
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#334155] sm:text-base">
                  En el mercado de almacenamiento externo abundan las fichas comerciales que
                  presumen velocidades pico de 1050 MB/s o 2000 MB/s sin advertir la caída drástica
                  al saturarse la caché SLC, el recalentamiento de la carcasa o la incompatibilidad
                  de USB 3.2 Gen 2x2 en equipos Mac Apple Silicon.{" "}
                  <strong>DiscoExterno.com</strong> nació para traducir esas especificaciones a
                  rendimiento real.
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#334155] sm:text-base">
                  Evaluamos <strong>SSD portátiles y discos duros HDD</strong> diferenciando memoria{" "}
                  <strong>TLC frente a QLC</strong> y grabación <strong>CMR frente a SMR</strong>,
                  detallamos requisitos reales para <strong>PC, Mac, PS5 y Xbox</strong>, y
                  redactamos manuales claros sobre sistemas de archivos, carcasas NVMe y{" "}
                  <strong>respaldos 3-2-1</strong> para que compres bien a la primera sin arriesgar
                  tus datos.
                </p>
              </article>
            </div>

            {/* Section 2: Business Trajectory Visual Credential Card */}
            <article className="overflow-hidden rounded-3xl border border-[#0284c7]/25 bg-gradient-to-br from-[#060b14] via-[#0b172a] to-[#0a2038] p-7 text-white shadow-lg sm:p-9">
              <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
                <div>
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#22d3ee]/30 bg-[#06b6d4]/15 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#67e8f9]">
                    Historial Emprendedor
                  </span>
                  <h2 className="mt-3 font-display text-2xl font-extrabold text-white sm:text-3xl">
                    Respaldo empresarial del creador de DiscoExterno.com: You Minox, Venzzio y
                    Proflimsa
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                    Detrás del enfoque analítico de{" "}
                    <strong className="text-white">DiscoExterno.com</strong> se encuentra la
                    experiencia práctica de{" "}
                    <strong className="text-white">Charlie Lingan</strong> como emprendedor digital
                    y constructor de marcas consolidadas. Su recorrido en la creación de activos web
                    y gestión comercial —vinculado a referencias como{" "}
                    <strong className="text-white">You Minox</strong>,{" "}
                    <strong className="text-white">Venzzio</strong> y{" "}
                    <strong className="text-white">Proflimsa</strong>— aporta seriedad operativa,
                    visión de largo plazo y exigencia técnica a cada artículo que publicamos.
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
                  <div className="rounded-2xl border border-white/12 bg-white/[0.06] px-4 py-3.5">
                    <div className="font-display text-base font-extrabold text-white">
                      You Minox
                    </div>
                    <p className="mt-0.5 text-xs text-slate-300">
                      Estructura vinculada al desarrollo de marcas digitales, comercio electrónico y
                      medios técnicos de consulta.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/12 bg-white/[0.06] px-4 py-3.5">
                    <div className="font-display text-base font-extrabold text-white">Venzzio</div>
                    <p className="mt-0.5 text-xs text-slate-300">
                      Marca comercial consolidada enfocada en diseño funcional, calidad de producto
                      y confianza del comprador.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/12 bg-white/[0.06] px-4 py-3.5">
                    <div className="font-display text-base font-extrabold text-white">
                      Proflimsa
                    </div>
                    <p className="mt-0.5 text-xs text-slate-300">
                      Referente empresarial en soluciones profesionales que sustenta la disciplina
                      de gestión y cumplimiento del titular.
                    </p>
                  </div>
                </div>
              </div>
            </article>

            {/* Section 3: Author Official Website (Single External Dofollow Link) + Direct Contact */}
            <div className="grid gap-6 md:grid-cols-2">
              <article className="rounded-3xl border border-[var(--line)] bg-white p-7 shadow-sm">
                <div className="eyebrow">Sitio del Fundador</div>
                <h2 className="mt-2.5 font-display text-2xl font-extrabold text-[#0b1220]">
                  Conoce más proyectos digitales de Charlie Lingan en charlielingan.com
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#334155] sm:text-base">
                  Todas las comparativas de discos externos USB4, unidades portátiles rugerizadas,
                  servidores NAS domésticos y carcasas NVMe se financian de forma independiente
                  mediante publicidad contextual y enlaces de afiliado, sin permitir que ningún
                  fabricante compre una valoración favorable.
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#334155] sm:text-base">
                  Si deseas conocer la biografía profesional, la trayectoria emprendedora y la red
                  de publicaciones digitales lideradas por Carlos Eden Lingan Borja, visita{" "}
                  <a
                    href="https://charlielingan.com"
                    className="font-bold text-[#0369a1] underline decoration-[#0284c7]/40 underline-offset-4 hover:text-[#0b1220]"
                  >
                    charlielingan.com
                  </a>
                  , su web oficial de referencia.
                </p>
              </article>

              <article className="rounded-3xl border border-[#0284c7]/30 bg-[#f0f7ff] p-7 shadow-sm">
                <div className="eyebrow">Buzón Oficial</div>
                <h2 className="mt-2.5 font-display text-2xl font-extrabold text-[#0b1220]">
                  Contacto técnico, correcciones de hardware y consultas en DiscoExterno.com
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#334155] sm:text-base">
                  Si detectas un cambio de controladora o firmware en un SSD externo, quieres
                  proponer una nueva prueba de compatibilidad con PS5, Mac o NAS, o necesitas
                  gestionar una consulta comercial o legal sobre{" "}
                  <strong>DiscoExterno.com</strong>, escribe directamente al correo oficial:
                </p>
                <div className="mt-5 rounded-2xl border border-[#0284c7]/25 bg-white p-4">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#475569]">
                    Atención directa del titular
                  </div>
                  <a
                    href="mailto:info@charlielingan.com"
                    className="mt-1 inline-block font-display text-lg font-extrabold text-[#0284c7] hover:underline"
                  >
                    info@charlielingan.com
                  </a>
                </div>
              </article>
            </div>

            {/* Internal Legal & Editorial Links */}
            <nav
              aria-label="Documentación editorial y legal de DiscoExterno.com"
              className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-[var(--line)] bg-[#f8fafc] p-5 text-xs font-bold"
            >
              <span className="mr-1 uppercase tracking-wider text-[#475569]">
                Documentación del portal:
              </span>
              <Link
                href="/sobre-nosotros/"
                className="rounded-full border border-[var(--line)] bg-white px-3.5 py-1.5 text-[#0b1220] transition hover:border-[#0284c7] hover:text-[#0284c7]"
              >
                Sobre Nosotros y Metodología
              </Link>
              <Link
                href="/aviso-afiliados-amazon/"
                className="rounded-full border border-[var(--line)] bg-white px-3.5 py-1.5 text-[#0b1220] transition hover:border-[#0284c7] hover:text-[#0284c7]"
              >
                Aviso de Afiliados de Amazon
              </Link>
              <Link
                href="/aviso-legal/"
                className="rounded-full border border-[var(--line)] bg-white px-3.5 py-1.5 text-[#0b1220] transition hover:border-[#0284c7] hover:text-[#0284c7]"
              >
                Aviso Legal
              </Link>
              <Link
                href="/politica-privacidad/"
                className="rounded-full border border-[var(--line)] bg-white px-3.5 py-1.5 text-[#0b1220] transition hover:border-[#0284c7] hover:text-[#0284c7]"
              >
                Política de Privacidad
              </Link>
              <Link
                href="/contacto/"
                className="rounded-full border border-[var(--line)] bg-white px-3.5 py-1.5 text-[#0b1220] transition hover:border-[#0284c7] hover:text-[#0284c7]"
              >
                Contacto
              </Link>
            </nav>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

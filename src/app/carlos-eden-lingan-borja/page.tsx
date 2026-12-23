import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import { LEGAL_LOCATION, SITE_NAME, SITE_URL } from "@/lib/site";

const CANONICAL = `${SITE_URL}/carlos-eden-lingan-borja/`;

export const metadata: Metadata = {
  title: "Carlos Eden Lingan Borja (Charlie Lingan) — Titular y Dirección Editorial",
  description:
    "Conoce a CARLOS EDEN LINGAN BORJA (Charlie Lingan), propietario y responsable editorial de DiscoExterno.com. Propósito técnico del portal en almacenamiento externo, trayectoria empresarial y contacto directo.",
  alternates: { canonical: CANONICAL },
  openGraph: {
    type: "profile",
    locale: "es_ES",
    url: CANONICAL,
    siteName: SITE_NAME,
    title: "Carlos Eden Lingan Borja (Charlie Lingan) | DiscoExterno.com",
    description:
      "Información oficial del propietario y responsable editorial de DiscoExterno.com: pruebas de velocidad en MB/s, SSD/HDD externos, consolas y copias de seguridad.",
  },
};

const profileSchema = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  "@id": `${CANONICAL}#profilepage`,
  url: CANONICAL,
  name: "Carlos Eden Lingan Borja (Charlie Lingan) — Propietario de DiscoExterno.com",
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
    jobTitle: "Propietario, Fundador y Director Editorial",
    description:
      "Emprendedor digital y director editorial de proyectos especializados en tecnología práctica y evaluación independiente de hardware de almacenamiento.",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Lima",
      addressCountry: "PE",
    },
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
                Titularidad Verificada &amp; Criterios E-E-A-T
              </span>
              <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
                CARLOS EDEN LINGAN BORJA
              </h1>
              <p className="mt-2 font-display text-xl font-bold text-[#38bdf8] sm:text-2xl">
                Más conocido como Charlie Lingan
              </p>
              <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
                Propietario legal, fundador y director editorial de{" "}
                <strong className="text-white">DiscoExterno.com</strong>. Esta
                página acredita de forma abierta quién lidera el proyecto en
                cumplimiento de las políticas de{" "}
                <strong className="text-white">Google AdSense</strong>, el{" "}
                <strong className="text-white">
                  Acuerdo Operativo de Amazon Afiliados
                </strong>{" "}
                y las directrices de calidad{" "}
                <strong className="text-white">E-E-A-T</strong> de Google.
              </p>
            </div>

            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/12 bg-white/[0.06] px-4 py-3.5 backdrop-blur-sm">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#67e8f9]">
                  Responsabilidad Legal
                </p>
                <p className="mt-1 font-display text-sm font-bold text-white">
                  CARLOS EDEN LINGAN BORJA
                </p>
                <p className="text-xs text-slate-300">{LEGAL_LOCATION}</p>
              </div>
              <div className="rounded-2xl border border-white/12 bg-white/[0.06] px-4 py-3.5 backdrop-blur-sm">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#67e8f9]">
                  Enfoque Técnico
                </p>
                <p className="mt-1 font-display text-sm font-bold text-white">
                  Almacenamiento Externo Real
                </p>
                <p className="text-xs text-slate-300">
                  SSD NVMe, HDD CMR, Consolas y NAS
                </p>
              </div>
              <div className="rounded-2xl border border-white/12 bg-white/[0.06] px-4 py-3.5 backdrop-blur-sm">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#67e8f9]">
                  Buzón Oficial
                </p>
                <a
                  href="mailto:info@charlielingan.com"
                  className="mt-1 inline-block font-display text-sm font-bold text-white underline decoration-[#38bdf8]/50 underline-offset-4 hover:text-[#67e8f9]"
                >
                  info@charlielingan.com
                </a>
                <p className="text-xs text-slate-300">
                  Consultas editoriales y comerciales
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 1: Ownership Identity & Real Technical Purpose */}
        <section className="py-12 sm:py-16">
          <div className="wrap max-w-5xl space-y-8">
            <div className="grid gap-6 md:grid-cols-2">
              <article className="rounded-3xl border border-[var(--line)] bg-white p-7 shadow-sm">
                <p className="eyebrow">Identidad del Propietario</p>
                <h2 className="mt-2.5 font-display text-2xl font-extrabold text-[#0b1220]">
                  Titularidad transparente y dirección editorial
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#334155] sm:text-base">
                  El sitio web <strong>discoexterno.com</strong> es propiedad
                  íntegra de{" "}
                  <strong>
                    CARLOS EDEN LINGAN BORJA, más conocido como Charlie Lingan
                  </strong>
                  , quien ostenta la titularidad jurídica, la supervisión
                  editorial y la responsabilidad de los contenidos técnicos
                  publicados en el dominio.
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#334155] sm:text-base">
                  Mantener una autoría identificable y auditable respalda tanto
                  a los lectores que confían sus copias de seguridad a nuestras
                  guías como el cumplimiento íntegro con{" "}
                  <strong>Google AdSense</strong>, el{" "}
                  <strong>Acuerdo Operativo de Amazon Afiliados</strong> (Amazon
                  Associates Operating Agreement) y los principios{" "}
                  <strong>E-E-A-T</strong> de experiencia, pericia, autoridad y
                  fiabilidad.
                </p>
              </article>

              <article className="rounded-3xl border border-[var(--line)] bg-[#f8fafc] p-7 shadow-sm">
                <p className="eyebrow">Propósito de DiscoExterno.com</p>
                <h2 className="mt-2.5 font-display text-2xl font-extrabold text-[#0b1220]">
                  Datos reales en MB/s para elegir sin perder archivos ni dinero
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#334155] sm:text-base">
                  La mayoría de cajas de discos externos prometen velocidades
                  teóricas &ldquo;hasta 1050 MB/s&rdquo; o &ldquo;2000
                  MB/s&rdquo; que se desploman en cuanto se llena la caché SLC o
                  cuando se conectan a un puerto incompatible.{" "}
                  <strong>DiscoExterno.com</strong> existe para desmontar esas
                  cifras de marketing con análisis claros y prácticos.
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#334155] sm:text-base">
                  Comparamos <strong>SSD y HDD externos</strong> por velocidad
                  sostenida real, arquitectura <strong>TLC frente a QLC</strong>{" "}
                  y <strong>CMR frente a SMR</strong>, verificamos compatibilidad
                  exacta en <strong>PC, Mac, PS5 y Xbox</strong>, y ofrecemos
                  guías paso a paso de formateo y{" "}
                  <strong>copias de seguridad 3-2-1</strong> para proteger tus
                  datos importantes con criterio técnico.
                </p>
              </article>
            </div>

            {/* Section 2: Business Trajectory Visual Credential Card */}
            <article className="overflow-hidden rounded-3xl border border-[#0284c7]/25 bg-gradient-to-br from-[#060b14] via-[#0b172a] to-[#0a2038] p-7 text-white shadow-lg sm:p-9">
              <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
                <div>
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#22d3ee]/30 bg-[#06b6d4]/15 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#67e8f9]">
                    Trayectoria Empresarial
                  </span>
                  <h2 className="mt-3 font-display text-2xl font-extrabold text-white sm:text-3xl">
                    Emprendedor digital y constructor de marcas consolidadas
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                    La solvencia editorial de{" "}
                    <strong className="text-white">DiscoExterno.com</strong> se
                    apoya en el recorrido real de{" "}
                    <strong className="text-white">Charlie Lingan</strong> como
                    emprendedor digital y desarrollador de marcas consolidadas.
                    Su experiencia liderando proyectos y estructuras comerciales
                    como <strong className="text-white">You Minox</strong>,{" "}
                    <strong className="text-white">Venzzio</strong> y{" "}
                    <strong className="text-white">Proflimsa</strong> respalda
                    el rigor operativo, la continuidad a largo plazo y el
                    compromiso de utilidad práctica de esta publicación.
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
                  <div className="rounded-2xl border border-white/12 bg-white/[0.06] px-4 py-3.5">
                    <p className="font-display text-base font-extrabold text-white">
                      You Minox
                    </p>
                    <p className="mt-0.5 text-xs text-slate-300">
                      Referente en iniciativas digitales, estrategia web y
                      medios especializados.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/12 bg-white/[0.06] px-4 py-3.5">
                    <p className="font-display text-base font-extrabold text-white">
                      Venzzio
                    </p>
                    <p className="mt-0.5 text-xs text-slate-300">
                      Desarrollo comercial y posicionamiento de marca con foco
                      en calidad.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/12 bg-white/[0.06] px-4 py-3.5">
                    <p className="font-display text-base font-extrabold text-white">
                      Proflimsa
                    </p>
                    <p className="mt-0.5 text-xs text-slate-300">
                      Trayectoria empresarial sólida orientada a operaciones y
                      servicio profesional.
                    </p>
                  </div>
                </div>
              </div>
            </article>

            {/* Section 3: Author Official Website (Single External Dofollow Link) + Direct Contact */}
            <div className="grid gap-6 md:grid-cols-2">
              <article className="rounded-3xl border border-[var(--line)] bg-white p-7 shadow-sm">
                <p className="eyebrow">Perfil Oficial</p>
                <h2 className="mt-2.5 font-display text-2xl font-extrabold text-[#0b1220]">
                  Ecosistema digital de Charlie Lingan
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#334155] sm:text-base">
                  Cada análisis de discos SSD externos, unidades HDD de gran
                  capacidad, carcasas NVMe y sistemas NAS que publicamos sigue
                  una política estricta de verificación técnica independiente,
                  sin aceptar pagos para alterar veredictos o puntuaciones.
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#334155] sm:text-base">
                  Para explorar la trayectoria completa, publicaciones
                  personales y el resto de proyectos dirigidos por Carlos Eden
                  Lingan Borja, puedes acceder directamente a{" "}
                  <a
                    href="https://charlielingan.com"
                    className="font-bold text-[#0369a1] underline decoration-[#0284c7]/40 underline-offset-4 hover:text-[#0b1220]"
                  >
                    charlielingan.com
                  </a>
                  , su plataforma oficial como emprendedor y creador digital.
                </p>
              </article>

              <article className="rounded-3xl border border-[#0284c7]/30 bg-[#f0f7ff] p-7 shadow-sm">
                <p className="eyebrow">Contacto Directo</p>
                <h2 className="mt-2.5 font-display text-2xl font-extrabold text-[#0b1220]">
                  ¿Consultas, correcciones o propuestas comerciales?
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#334155] sm:text-base">
                  Valoramos la retroalimentación técnica de lectores, ingenieros
                  y marcas. Si deseas sugerir una prueba de rendimiento,
                  reportar una actualización de firmware o interfaz, o tratar
                  asuntos comerciales y legales relacionados con{" "}
                  <strong>DiscoExterno.com</strong>, comunícate directamente por
                  correo electrónico:
                </p>
                <div className="mt-5 rounded-2xl border border-[#0284c7]/25 bg-white p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#475569]">
                    Correo oficial del titular
                  </p>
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
                Transparencia del portal:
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

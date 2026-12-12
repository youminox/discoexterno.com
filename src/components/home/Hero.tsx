import Link from "next/link";
import OpenChatButton from "@/components/OpenChatButton";

export default function Hero({
  totalPublished,
  featuredCount,
}: {
  totalPublished: number;
  featuredCount: number;
}) {
  return (
    <section className="hero pt-[104px] pb-16 sm:pt-[122px] sm:pb-24">
      <div className="wrap relative z-10 grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-sky-400/35 bg-sky-500/15 px-3.5 py-1.5 font-display text-xs font-extrabold uppercase tracking-wider text-[#67e8f9]">
            <span className="h-2 w-2 rounded-full bg-[#22d3ee]" />
            Ingeniería de Almacenamiento Externo · Datos Reales MB/s
          </span>

          <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.04] tracking-tight text-white sm:text-6xl">
            Elige tu <span className="text-[#38bdf8]">SSD o Disco Duro Externo</span> sin cuellos de botella ni pérdidas
            de datos.
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Comparativas basadas en velocidades sostenidas reales (USB 3.2 Gen 2, 20 Gbps, USB4 y Thunderbolt 4),
            memoria TLC vs QLC, discos CMR para copias 3-2-1, compatibilidad verificada con Windows, macOS, PS5, PS4,
            Xbox e iPhone Pro.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <a href="#galeria-comparativas" className="btn btn-electric shine">
              Ver {featuredCount} Comparativas Destacadas →
            </a>
            <a href="#calculadora-almacenamiento" className="btn btn-glass">
              Calculadora TB / Formato
            </a>
            <OpenChatButton label="Preguntar al Asesor IA" className="btn btn-glass" />
          </div>

          <div className="mt-10 grid grid-cols-2 gap-4 border-t border-white/12 pt-7 sm:grid-cols-4">
            {[
              { val: `${totalPublished}+`, lbl: "Guías activas hoy" },
              { val: "3.800 MB/s", lbl: "Benchmarks USB4/TB4" },
              { val: "7 Silos", lbl: "SSD, HDD, Consolas, NAS" },
              { val: "ES / US", lbl: "Precios Amazon al día" },
            ].map((stat) => (
              <div key={stat.lbl}>
                <p className="font-display text-2xl font-extrabold text-white sm:text-3xl">{stat.val}</p>
                <p className="mt-0.5 text-xs font-medium text-slate-400">{stat.lbl}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-white/15 bg-white/5 p-6 backdrop-blur-md">
          <p className="font-display text-xs font-extrabold uppercase tracking-wider text-[#67e8f9]">
            Rutas rápidas de mayor impacto
          </p>
          <div className="mt-4 space-y-3">
            {[
              {
                href: "/ssd-externos/",
                title: "SSD Externos Portátiles USB-C / USB4",
                sub: "Samsung T7 Shield, T9, SanDisk Extreme, Crucial X9/X10 Pro",
                badge: "10–40 Gbps",
              },
              {
                href: "/hdd-externos/",
                title: "Discos Duros HDD Externos (1 TB a 24 TB)",
                sub: "WD Elements, My Passport, Seagate Expansion, Toshiba Canvio",
                badge: "Alto TB/€",
              },
              {
                href: "/consolas/",
                title: "Almacenamiento PS5, PS4 y Xbox Series X|S",
                sub: "Formateo exFAT/Ampliado, USB 3.0 y expansión NVMe",
                badge: "Gaming",
              },
              {
                href: "/formateo-y-soluciones/",
                title: "Formateo Seguro y Solución de Errores",
                sub: "Disco no aparece, formato RAW, exFAT vs NTFS vs APFS",
                badge: "Soporte",
              },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#0b1220]/70 p-4 transition hover:border-[#38bdf8] hover:bg-[#0e1b30]"
              >
                <div>
                  <span className="inline-block rounded-full bg-sky-500/20 px-2 py-0.5 text-[10px] font-extrabold text-[#67e8f9]">
                    {item.badge}
                  </span>
                  <p className="mt-1 font-display text-sm font-extrabold text-white group-hover:text-[#38bdf8]">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">{item.sub}</p>
                </div>
                <span className="text-lg text-[#38bdf8] transition group-hover:translate-x-1">→</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

import Link from "next/link";
import { LEGAL_EMAIL, LEGAL_LOCATION, SITE_NAME } from "@/lib/site";

const SILO_LINKS = [
  { href: "/ssd-externos/", label: "SSD Externos Portátiles" },
  { href: "/hdd-externos/", label: "Discos Duros HDD Externos" },
  { href: "/consolas/", label: "Consolas y Gaming (PS5/PS4/Xbox)" },
  { href: "/mac-y-creadores/", label: "Mac, iPhone Pro y Creadores" },
  { href: "/carcasas-y-docking/", label: "Carcasas NVMe, Docking y Cables" },
  { href: "/nas-y-backups/", label: "Servidores NAS y Copias 3-2-1" },
  { href: "/formateo-y-soluciones/", label: "Formateo y Solución de Errores" },
];

const FLAGSHIP_LINKS = [
  { href: "/ssd-externos/mejores-ssd-externos-portatiles-calidad-precio/", label: "Mejores SSD Externos Portátiles" },
  { href: "/ssd-externos/mejores-ssd-externos-usb4-thunderbolt-4/", label: "Mejores SSD USB4 y Thunderbolt 4" },
  { href: "/hdd-externos/mejores-discos-duros-externos-4tb-y-5tb-portatiles/", label: "Discos Externos de 4 TB y 5 TB" },
  { href: "/consolas/mejores-discos-duros-y-ssd-externos-para-ps5/", label: "Discos y SSD Externos para PS5" },
  { href: "/mac-y-creadores/mejores-ssd-externos-magsafe-prores-4k-iphone-pro/", label: "SSD MagSafe ProRes 4K iPhone Pro" },
  { href: "/nas-y-backups/mejores-servidores-nas-domesticos-2-y-4-bahias/", label: "Servidores NAS de 2 y 4 Bahías" },
];

const LEGAL_LINKS = [
  { href: "/carlos-eden-lingan-borja/", label: "Titularidad (Charlie Lingan)" },
  { href: "/sobre-nosotros/", label: "Sobre Nosotros y Metodología" },
  { href: "/aviso-afiliados-amazon/", label: "Aviso de Afiliados de Amazon" },
  { href: "/aviso-legal/", label: "Aviso Legal" },
  { href: "/politica-privacidad/", label: "Política de Privacidad" },
  { href: "/politica-de-cookies/", label: "Política de Cookies" },
  { href: "/terminos-y-condiciones/", label: "Términos y Condiciones" },
  { href: "/contacto/", label: "Contacto" },
];

export default function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-[#060b14] text-slate-300">
      <div className="wrap grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link href="/" className="inline-flex items-center gap-2.5 font-display text-xl font-extrabold text-white">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-[#06b6d4] to-[#0284c7] text-base">
              💾
            </span>
            <span>
              Disco<span className="text-[#38bdf8]">Externo</span>.com
            </span>
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-slate-400">
            Guías técnicas independientes sobre unidades SSD externas, discos duros HDD, compatibilidad con consolas,
            macOS, Windows, carcasas NVMe, servidores NAS y protocolos de respaldo de datos.
          </p>
          <p className="mt-4 text-xs leading-relaxed text-slate-500">
            En calidad de Afiliado de Amazon, {SITE_NAME} obtiene ingresos por las compras adscritas que cumplen los
            requisitos aplicables, sin coste adicional para el comprador.
          </p>
        </div>

        <div>
          <h3 className="font-display text-sm font-extrabold uppercase tracking-wider text-white">
            Categorías de Almacenamiento
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {SILO_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-slate-400 transition hover:text-[#38bdf8]">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-display text-sm font-extrabold uppercase tracking-wider text-white">
            Comparativas Destacadas
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {FLAGSHIP_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-slate-400 transition hover:text-[#38bdf8]">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-display text-sm font-extrabold uppercase tracking-wider text-white">
            Información Legal y E-E-A-T
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {LEGAL_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-slate-400 transition hover:text-[#38bdf8]">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800/80 py-6">
        <div className="wrap flex flex-col justify-between gap-2 text-xs text-slate-400 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <p className="text-slate-200">
              Esta web es Propiedad de{" "}
              <Link
                href="/carlos-eden-lingan-borja/"
                className="font-bold text-[#38bdf8] underline decoration-[#38bdf8]/40 underline-offset-4 hover:text-white"
              >
                CARLOS EDEN LINGAN BORJA
              </Link>
              .
            </p>
            <p className="text-slate-500">
              © {new Date().getFullYear()} {SITE_NAME} · {LEGAL_LOCATION}
            </p>
          </div>
          <p className="text-slate-400">
            Contacto editorial y legal:{" "}
            <a
              href="mailto:info@charlielingan.com"
              className="text-[#38bdf8] hover:underline"
            >
              {LEGAL_EMAIL}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}

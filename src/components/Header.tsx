"use client";

import Link from "next/link";
import { useState } from "react";
import SearchModal from "@/components/SearchModal";

const NAV_LINKS = [
  { href: "/ssd-externos/", label: "SSD Externos" },
  { href: "/hdd-externos/", label: "HDD Externos" },
  { href: "/consolas/", label: "Consolas" },
  { href: "/mac-y-creadores/", label: "Mac y Creadores" },
  { href: "/carcasas-y-docking/", label: "Carcasas NVMe" },
  { href: "/nas-y-backups/", label: "NAS y Backups" },
  { href: "/formateo-y-soluciones/", label: "Formateo y Errores" },
];

export default function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-[var(--line)] bg-white/92 backdrop-blur-md">
      <div className="wrap flex h-[68px] items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 font-display text-lg font-extrabold tracking-tight text-[#0b1220]">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-[#06b6d4] to-[#0284c7] text-base text-white shadow-sm">
            💾
          </span>
          <span>
            Disco<span className="text-[#0284c7]">Externo</span>
          </span>
        </Link>

        <nav aria-label="Categorías principales" className="hidden items-center gap-5 xl:flex">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-semibold text-[#334155] transition hover:text-[#0284c7]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Buscar guías y comparativas"
            onClick={() => window.dispatchEvent(new Event("de-open-search"))}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--line)] bg-[#f8fafc] px-3 text-xs font-bold text-[#334155] transition hover:border-[#0284c7] hover:bg-[#f0f7ff] hover:text-[#0284c7]"
          >
            <span aria-hidden>🔍</span>
            <span className="hidden sm:inline">Buscar</span>
            <kbd className="hidden rounded bg-white px-1.5 py-0.5 text-[10px] font-bold text-slate-400 ring-1 ring-slate-200 md:inline">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event("de-open-chat"))}
            className="hidden cursor-pointer items-center gap-1.5 rounded-full bg-[#0b1220] px-4 py-2 font-display text-xs font-bold text-white transition hover:bg-[#0284c7] sm:inline-flex"
          >
            <span className="h-2 w-2 rounded-full bg-[#22d3ee]" />
            <span>Asesor IA</span>
          </button>

          <button
            type="button"
            aria-label="Abrir menú"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="grid h-10 w-10 cursor-pointer place-items-center rounded-xl border border-[var(--line)] text-lg text-[#0b1220] xl:hidden"
          >
            {open ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-[var(--line)] bg-white px-5 py-4 shadow-xl xl:hidden">
          <nav className="grid gap-2 sm:grid-cols-2">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-bold text-[#0b1220] hover:bg-[#f0f7ff] hover:text-[#0284c7]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
      <SearchModal />
    </header>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

interface SearchItem {
  p: string;
  t: string;
  c: string;
  y: "T" | "I";
  k: string;
}

const QUICK_HUBS = [
  { href: "/ssd-externos/", label: "⚡ SSD Externos" },
  { href: "/hdd-externos/", label: "💾 Discos HDD" },
  { href: "/consolas/", label: "🎮 PS5 / PS4 / Xbox" },
  { href: "/mac-y-creadores/", label: "🎬 Mac / ProRes" },
  { href: "/carcasas-y-docking/", label: "🔌 Carcasas NVMe" },
  { href: "/nas-y-backups/", label: "🛡️ NAS y Backups" },
  { href: "/formateo-y-soluciones/", label: "🛠️ Formateo y Errores" },
];

function norm(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export default function SearchModal() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<SearchItem[] | null>(null);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("de-open-search", onOpen);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("de-open-search", onOpen);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    setTimeout(() => inputRef.current?.focus(), 20);
    if (items !== null || loading) return;
    setLoading(true);
    fetch("/api/search-index/")
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((d) => setItems(Array.isArray(d?.items) ? d.items : []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [open, items, loading]);

  const results = useMemo(() => {
    if (!items || !query.trim()) return [];
    const tokens = norm(query).split(/\s+/).filter(Boolean);
    if (!tokens.length) return [];
    const scored: { item: SearchItem; score: number }[] = [];
    for (const item of items) {
      const hay = norm(`${item.t} ${item.k} ${item.c}`);
      let ok = true;
      let score = 0;
      for (const tok of tokens) {
        if (!hay.includes(tok)) {
          ok = false;
          break;
        }
        if (norm(item.t).includes(tok)) score += 3;
        else if (norm(item.k).includes(tok)) score += 2;
        else score += 1;
      }
      if (ok) {
        if (item.y === "T") score += 0.5;
        scored.push({ item, score });
      }
    }
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 10).map((s) => s.item);
  }, [items, query]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Buscar guías y comparativas"
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#060b14]/65 px-4 pt-16 backdrop-blur-xs sm:pt-24"
      onClick={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
    >
      <div className="w-full max-w-2xl overflow-hidden rounded-3xl border border-[var(--line)] bg-white shadow-2xl">
        <div className="flex items-center gap-3 border-b border-[var(--line)] px-5 py-4">
          <span className="text-lg" aria-hidden>
            🔍
          </span>
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Busca SSD, Samsung T7, PS5, PS4 exFAT, carcasa NVMe, NAS, RAW..."
            className="flex-1 bg-transparent text-base text-[#0b1220] outline-none placeholder:text-slate-400"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Cerrar buscador"
            className="cursor-pointer rounded-lg border border-[var(--line)] px-2.5 py-1 text-xs font-bold text-[#475569] hover:bg-slate-100"
          >
            ESC
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-4 sm:p-5">
          {!query.trim() ? (
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--muted)]">
                Explorar por categoría ({items ? `${items.length} guías activas` : "cargando catálogo…"})
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {QUICK_HUBS.map((h) => (
                  <Link
                    key={h.href}
                    href={h.href}
                    onClick={() => setOpen(false)}
                    className="rounded-full border border-[var(--line)] bg-[#f8fafc] px-3.5 py-1.5 text-xs font-bold text-[#0b1220] transition hover:border-[#0284c7] hover:bg-[#f0f7ff] hover:text-[#0284c7]"
                  >
                    {h.label}
                  </Link>
                ))}
              </div>
              <p className="mt-5 text-xs font-extrabold uppercase tracking-wider text-[var(--muted)]">
                Búsquedas populares
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {["Samsung T7", "USB4", "PS5", "exFAT PS4", "Time Machine", "Carcasa NVMe", "WD Red NAS", "RAW"].map(
                  (term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => setQuery(term)}
                      className="cursor-pointer rounded-lg bg-sky-50 px-2.5 py-1 text-xs font-semibold text-[#0369a1] hover:bg-sky-100"
                    >
                      {term}
                    </button>
                  )
                )}
              </div>
            </div>
          ) : loading ? (
            <p className="py-8 text-center text-sm text-[var(--muted)]">Cargando índice de guías…</p>
          ) : results.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm font-semibold text-[#0b1220]">No encontramos resultados para «{query}».</p>
              <p className="mt-1 text-xs text-[var(--muted)]">
                Prueba con palabras más cortas (ej. «PS4», «exFAT», «4 TB», «Synology») o pregunta al Asesor IA.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[var(--line)]">
              {results.map((r) => (
                <li key={r.p}>
                  <Link
                    href={r.p}
                    onClick={() => setOpen(false)}
                    className="flex items-start justify-between gap-3 rounded-xl px-3 py-3 transition hover:bg-[#f0f7ff]"
                  >
                    <div>
                      <p className="font-display text-sm font-bold text-[#0b1220]">{r.t}</p>
                      <p className="mt-0.5 text-[11px] font-semibold text-[#0369a1]">
                        {r.c} · {r.y === "T" ? "Comparativa" : "Guía Técnica"}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs font-extrabold text-[#0284c7]">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

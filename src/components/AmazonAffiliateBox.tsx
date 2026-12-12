"use client";

import { useEffect, useState } from "react";
import {
  AMAZON_TAG_ES,
  AMAZON_TAG_US,
  type AmazonStoreRegion,
  buildAmazonUrl,
  detectUserAmazonRegion,
  inferCategoryType,
} from "@/lib/amazon";

export interface AffiliateCardItem {
  name: string;
  badge?: string;
  query?: string;
  queryES?: string;
  queryUS?: string;
  asinES?: string;
  asinUS?: string;
  idealFor?: string;
  summary?: string;
  specs?: Record<string, string>;
  pros?: string[];
  cons?: string[];
}

interface AmazonAffiliateBoxProps {
  variant: "inline" | "showcase" | "sidebar";
  sectionTitle?: string;
  sectionSubtitle?: string;
  products: AffiliateCardItem[];
}

function ProductIcon({ name }: { name: string }) {
  const kind = inferCategoryType(name);
  const emoji =
    kind === "consolas"
      ? "🎮"
      : kind === "mac"
        ? "🎬"
        : kind === "carcasas"
          ? "🔌"
          : kind === "nas"
            ? "🛡️"
            : kind === "hdd"
              ? "💾"
              : "⚡";
  return (
    <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-sky-300/60 bg-sky-500/10 text-xl">
      <span aria-hidden>{emoji}</span>
    </div>
  );
}

export default function AmazonAffiliateBox({
  variant,
  sectionTitle = "Unidades recomendadas en Amazon",
  sectionSubtitle = "Selección técnica basada en velocidades sostenidas reales, controladora e interfaz USB. Cambia entre Amazon España y EE. UU. cuando quieras.",
  products,
}: AmazonAffiliateBoxProps) {
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  if (!products || products.length === 0) return null;

  const storeName = region === "ES" ? "Amazon.es" : "Amazon.com";
  const activeTag = region === "ES" ? AMAZON_TAG_ES : AMAZON_TAG_US;

  if (variant === "inline") {
    const primary = products[0];
    const url = buildAmazonUrl(primary, region);
    return (
      <aside
        aria-label="Recomendación destacada en Amazon"
        className="my-8 rounded-2xl border-2 border-sky-500/40 bg-gradient-to-br from-[#f6fbff] via-[#eef6ff] to-[#e6f3ff] p-5 shadow-sm sm:p-6"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/50 bg-sky-500/15 px-3 py-1 text-xs font-extrabold text-sky-950">
            {primary.badge || "Recomendación Técnica"}
          </span>
          <div className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-white px-2.5 py-0.5 text-[11px] font-bold text-slate-800">
            <span>Tienda:</span>
            <button
              type="button"
              onClick={() => setRegion("ES")}
              className={`cursor-pointer rounded-full px-1.5 py-0.5 transition ${
                region === "ES" ? "bg-[#0284c7] font-extrabold text-white" : "hover:text-sky-700"
              }`}
            >
              🇪🇸 ES
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={() => setRegion("US")}
              className={`cursor-pointer rounded-full px-1.5 py-0.5 transition ${
                region === "US" ? "bg-[#0284c7] font-extrabold text-white" : "hover:text-sky-700"
              }`}
            >
              🇺🇸 US
            </button>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <ProductIcon name={primary.name} />
            <div>
              <h3 className="font-display text-base font-extrabold leading-snug text-[#0b1220] sm:text-lg">
                {primary.name}
              </h3>
              {(primary.summary || primary.idealFor) && (
                <p className="mt-1 text-xs leading-relaxed text-[#475569] sm:text-sm">
                  {primary.summary || `Ideal para: ${primary.idealFor}`}
                </p>
              )}
            </div>
          </div>
          <a
            href={url}
            target="_blank"
            rel="nofollow sponsored noopener noreferrer"
            className="btn btn-electric shrink-0 px-5 py-3 text-xs sm:text-sm"
          >
            <span>Ver en {storeName}</span>
            <span aria-hidden>→</span>
          </a>
        </div>
      </aside>
    );
  }

  if (variant === "sidebar") {
    return (
      <div className="rounded-2xl border border-[var(--line)] bg-gradient-to-b from-[#f5faff] to-white p-5 shadow-xs">
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0369a1]">
            🛒 En {storeName}
          </span>
          <div className="inline-flex items-center gap-1 rounded-full border border-[var(--line)] bg-white px-2 py-0.5 text-[10px] font-bold text-[#475569]">
            <button
              type="button"
              onClick={() => setRegion("ES")}
              className={`cursor-pointer ${region === "ES" ? "font-extrabold text-[#0284c7] underline" : ""}`}
            >
              🇪🇸 ES
            </button>
            <span>·</span>
            <button
              type="button"
              onClick={() => setRegion("US")}
              className={`cursor-pointer ${region === "US" ? "font-extrabold text-[#0284c7] underline" : ""}`}
            >
              🇺🇸 US
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {products.slice(0, 3).map((prod, idx) => (
            <div key={`${prod.name}-${idx}`} className="rounded-xl border border-[var(--line)] bg-white p-3.5">
              {prod.badge && (
                <span className="inline-block rounded-md bg-sky-100 px-2 py-0.5 text-[10px] font-extrabold text-sky-950">
                  {prod.badge}
                </span>
              )}
              <p className="mt-1.5 text-xs font-extrabold leading-snug text-[#0b1220]">{prod.name}</p>
              <a
                href={buildAmazonUrl(prod, region)}
                target="_blank"
                rel="nofollow sponsored noopener noreferrer"
                className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#0284c7] px-3 py-2 text-xs font-extrabold text-white transition hover:bg-[#0369a1]"
              >
                <span>Ver precio en {storeName}</span>
                <span>→</span>
              </a>
            </div>
          ))}
        </div>

        <p className="mt-3 text-[10px] leading-relaxed text-[var(--muted)]">
          Enlaces de afiliado de Amazon ({activeTag}). Sin coste adicional para ti.
        </p>
      </div>
    );
  }

  return (
    <section id="productos-recomendados" className="my-10 scroll-mt-24">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Selección Verificada</p>
          <h2 className="mt-1.5 font-display text-2xl font-extrabold text-[#0b1220] sm:text-3xl">{sectionTitle}</h2>
          <p className="mt-1.5 max-w-2xl text-sm text-[var(--muted)]">{sectionSubtitle}</p>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[#f8fafc] px-3 py-1.5 text-xs font-bold text-[#0b1220]">
          <span>Tienda Amazon:</span>
          <button
            type="button"
            onClick={() => setRegion("ES")}
            className={`cursor-pointer rounded-full px-2.5 py-0.5 transition ${
              region === "ES" ? "bg-[#0284c7] text-white" : "hover:text-[#0284c7]"
            }`}
          >
            🇪🇸 España
          </button>
          <button
            type="button"
            onClick={() => setRegion("US")}
            className={`cursor-pointer rounded-full px-2.5 py-0.5 transition ${
              region === "US" ? "bg-[#0284c7] text-white" : "hover:text-[#0284c7]"
            }`}
          >
            🇺🇸 USA / Latam
          </button>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {products.map((prod, idx) => (
          <div
            key={`${prod.name}-${idx}`}
            className="flex flex-col justify-between rounded-2xl border border-[var(--line)] bg-white p-5 shadow-xs transition hover:border-sky-400 hover:shadow-md"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <ProductIcon name={prod.name} />
                  <div>
                    {prod.badge && (
                      <span className="inline-block rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] font-extrabold text-sky-950">
                        {prod.badge}
                      </span>
                    )}
                    <h3 className="mt-1 font-display text-lg font-extrabold leading-snug text-[#0b1220]">
                      {prod.name}
                    </h3>
                  </div>
                </div>
              </div>

              {prod.summary && <p className="mt-3 text-sm leading-relaxed text-[#334155]">{prod.summary}</p>}

              {prod.specs && Object.keys(prod.specs).length > 0 && (
                <dl className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-[#f8fafc] p-3 text-xs">
                  {Object.entries(prod.specs).map(([k, v]) => (
                    <div key={k}>
                      <dt className="font-semibold text-[var(--muted)]">{k}</dt>
                      <dd className="font-bold text-[#0b1220]">{v}</dd>
                    </div>
                  ))}
                </dl>
              )}

              {(prod.pros?.length || prod.cons?.length) ? (
                <div className="mt-4 grid gap-3 text-xs sm:grid-cols-2">
                  {prod.pros && prod.pros.length > 0 && (
                    <ul className="space-y-1 text-emerald-900">
                      {prod.pros.map((p) => (
                        <li key={p} className="flex items-start gap-1.5">
                          <span className="font-extrabold text-emerald-600">+</span>
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {prod.cons && prod.cons.length > 0 && (
                    <ul className="space-y-1 text-slate-600">
                      {prod.cons.map((c) => (
                        <li key={c} className="flex items-start gap-1.5">
                          <span className="font-extrabold text-amber-600">−</span>
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ) : null}
            </div>

            <div className="mt-5 border-t border-[var(--line)] pt-4">
              {prod.idealFor && (
                <p className="mb-3 text-xs text-[var(--muted)]">
                  <strong className="text-[#0b1220]">Ideal para:</strong> {prod.idealFor}
                </p>
              )}
              <a
                href={buildAmazonUrl(prod, region)}
                target="_blank"
                rel="nofollow sponsored noopener noreferrer"
                className="btn btn-primary w-full py-2.5 text-sm"
              >
                <span>Comprobar precio en {storeName}</span>
                <span aria-hidden>→</span>
              </a>
            </div>
          </div>
        ))}
      </div>

      <p className="mt-3 text-xs text-[var(--muted)]">
        Transparencia editorial: enlaces patrocinados del programa de Afiliados de Amazon ({activeTag}). Consulta precios
        y disponibilidad actualizados directamente en {storeName}.
      </p>
    </section>
  );
}

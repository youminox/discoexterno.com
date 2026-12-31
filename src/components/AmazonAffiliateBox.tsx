"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AMAZON_TAG_ES,
  AMAZON_TAG_US,
  type AmazonStoreRegion,
  buildAmazonUrl,
  getStoredOrDetectedAmazonRegion,
  inferCategoryType,
  setStoredAmazonRegion,
} from "@/lib/amazon";
import {
  type AmazonLiveItem,
  type AmazonVariationItem,
  extractCapacityLabel,
  fetchAmazonBundle,
  fetchAmazonSearch,
  fetchAmazonVariations,
  formatFetchedAtEs,
} from "@/lib/amazon-creators-client";

export interface AffiliateCardItem {
  name: string;
  badge?: string;
  query?: string;
  queryES?: string;
  queryUS?: string;
  asinES?: string;
  asinUS?: string;
  variationAsin?: string;
  idealFor?: string;
  summary?: string;
  specs?: Record<string, string>;
  pros?: string[];
  cons?: string[];
  ctaLabel?: string;
}

interface AmazonAffiliateBoxProps {
  variant: "inline" | "showcase" | "sidebar" | "mobile-sticky" | "verdict" | "vs";
  sectionTitle?: string;
  sectionSubtitle?: string;
  products: AffiliateCardItem[];
}

function ProductIcon({ name, size = "md" }: { name: string; size?: "sm" | "md" | "lg" }) {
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
  const dims =
    size === "sm"
      ? "h-10 w-10 text-lg"
      : size === "lg"
        ? "h-24 w-24 text-3xl"
        : "h-14 w-14 text-2xl";
  return (
    <div
      className={`grid shrink-0 place-items-center rounded-xl border border-sky-300/60 bg-sky-500/10 ${dims}`}
    >
      <span aria-hidden>{emoji}</span>
    </div>
  );
}

function ProductPhoto({
  src,
  alt,
  fallbackName,
  size = "md",
}: {
  src?: string | null;
  alt: string;
  fallbackName: string;
  size?: "sm" | "md" | "lg";
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return <ProductIcon name={fallbackName} size={size} />;
  }

  const boxClass =
    size === "sm"
      ? "h-12 w-12 p-1"
      : size === "lg"
        ? "h-28 w-28 sm:h-32 sm:w-32 p-2"
        : "h-16 w-16 p-1.5";

  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-2xs ${boxClass}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className="h-full w-full object-contain"
      />
    </div>
  );
}

interface ResolvedOffer {
  live: boolean;
  asin: string | null;
  url: string;
  imageUrl: string | null;
  priceDisplay: string | null;
  listPriceDisplay: string | null;
  savingsPercentage: number | null;
  inStock: boolean;
  isOutOfStock: boolean;
  fetchedAt: string | null;
  alternatives: AmazonLiveItem[];
}

function getQueryForEs(prod: AffiliateCardItem): string {
  return (prod.queryES || prod.query || prod.name || "").trim().replace(/\s+/g, " ");
}

export default function AmazonAffiliateBox({
  variant,
  sectionTitle = "Unidades recomendadas en Amazon",
  sectionSubtitle = "Selección técnica basada en velocidades sostenidas reales, controladora e interfaz USB. Cambia entre Amazon España y EE. UU. cuando quieras.",
  products,
}: AmazonAffiliateBoxProps) {
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [stickyVisible, setStickyVisible] = useState(false);
  const [stickyDismissed, setStickyDismissed] = useState(false);
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");

  const [bundleLive, setBundleLive] = useState(false);
  const [liveItems, setLiveItems] = useState<Record<string, AmazonLiveItem>>({});
  const [liveSearches, setLiveSearches] = useState<Record<string, AmazonLiveItem[]>>({});
  const [variationsByIdx, setVariationsByIdx] = useState<Record<number, AmazonVariationItem[]>>({});
  const [selectedVarByIdx, setSelectedVarByIdx] = useState<Record<number, string>>({});
  const [extraAltByIdx, setExtraAltByIdx] = useState<Record<number, AmazonLiveItem[]>>({});

  useEffect(() => {
    setRegion(getStoredOrDetectedAmazonRegion());
    const onRegionChange = (e: Event) => {
      const next = (e as CustomEvent<AmazonStoreRegion>).detail;
      if (next === "ES" || next === "US") setRegion(next);
    };
    window.addEventListener("de-amz-region", onRegionChange);
    return () => window.removeEventListener("de-amz-region", onRegionChange);
  }, []);

  useEffect(() => {
    if (variant !== "mobile-sticky") return;
    const onScroll = () => setStickyVisible(window.scrollY > 360);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [variant]);

  const productsSignature = useMemo(
    () =>
      (products || [])
        .slice(0, 6)
        .map((p) => `${p.asinES || ""}|${getQueryForEs(p)}|${p.variationAsin || ""}`)
        .join(";;"),
    [products]
  );

  // Fetch Amazon Creators API live bundle ONLY in ES
  useEffect(() => {
    if (region !== "ES" || !products || products.length === 0) {
      setBundleLive(false);
      setLiveItems({});
      setLiveSearches({});
      setVariationsByIdx({});
      setSelectedVarByIdx({});
      setExtraAltByIdx({});
      return;
    }

    let cancelled = false;
    const targetSlice =
      variant === "inline" || variant === "mobile-sticky"
        ? products.slice(0, 1)
        : variant === "sidebar"
          ? products.slice(0, 3)
          : products.slice(0, 6);

    const asins: string[] = [];
    const searchQueries: string[] = [];
    for (const p of targetSlice) {
      if (p.asinES) {
        asins.push(p.asinES.trim().toUpperCase());
      } else {
        const q = getQueryForEs(p);
        if (q) searchQueries.push(q);
      }
    }
    const primaryVarAsin = targetSlice[0]?.variationAsin || targetSlice[0]?.asinES || undefined;

    (async () => {
      const res = await fetchAmazonBundle({
        asins,
        searchQueries: searchQueries.slice(0, 6),
        variationAsin: primaryVarAsin,
        country: "ES",
        partnerTag: AMAZON_TAG_ES,
      });
      if (cancelled) return;

      setBundleLive(Boolean(res.live));
      setLiveItems(res.items || {});
      setLiveSearches(res.searches || {});

      if (res.variations && res.variations.length > 1) {
        setVariationsByIdx((prev) => ({ ...prev, 0: res.variations }));
      }

      if (!res.live) return;

      // Resolve variations (1TB / 2TB / 4TB / 5TB) for discovered ASINs on rich views
      const shouldFetchVars =
        variant === "showcase" || variant === "verdict" || variant === "vs" || variant === "inline";
      if (shouldFetchVars) {
        const varLimit = variant === "inline" ? 1 : Math.min(targetSlice.length, 3);
        for (let idx = 0; idx < varLimit; idx++) {
          if (idx === 0 && res.variations && res.variations.length > 1) continue;
          const p = targetSlice[idx];
          const directItem = p.asinES ? res.items[p.asinES.trim().toUpperCase()] : undefined;
          const searchList = res.searches[getQueryForEs(p)] || [];
          const matchedItem = directItem || searchList.find((x) => x.in_stock && !x.is_out_of_stock) || searchList[0];
          const resolvedAsin = matchedItem?.asin;
          if (!resolvedAsin) continue;

          fetchAmazonVariations(resolvedAsin, AMAZON_TAG_ES).then((vRes) => {
            if (!cancelled && vRes.variations.length > 1) {
              setVariationsByIdx((prev) => ({ ...prev, [idx]: vRes.variations }));
            }
          });
        }
      }

      // If an ASIN-direct item is out of stock and lacks search results, fetch in-stock alternatives
      for (let idx = 0; idx < targetSlice.length; idx++) {
        const p = targetSlice[idx];
        const q = getQueryForEs(p);
        const directItem = p.asinES ? res.items[p.asinES.trim().toUpperCase()] : undefined;
        if (directItem?.is_out_of_stock && (!res.searches[q] || res.searches[q].length === 0) && q) {
          fetchAmazonSearch(q, 4, AMAZON_TAG_ES).then((alts) => {
            if (!cancelled && alts.length > 0) {
              setExtraAltByIdx((prev) => ({ ...prev, [idx]: alts }));
            }
          });
        }
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [region, variant, productsSignature]);

  const chooseRegion = (r: AmazonStoreRegion) => {
    setRegion(r);
    setStoredAmazonRegion(r);
  };

  if (!products || products.length === 0) return null;

  const storeName = region === "ES" ? "Amazon.es" : "Amazon.com";
  const activeTag = region === "ES" ? AMAZON_TAG_ES : AMAZON_TAG_US;

  function resolveOffer(prod: AffiliateCardItem, idx: number): ResolvedOffer {
    const fallbackUrl = buildAmazonUrl(prod, region);
    if (region !== "ES" || !bundleLive) {
      return {
        live: false,
        asin: null,
        url: fallbackUrl,
        imageUrl: null,
        priceDisplay: null,
        listPriceDisplay: null,
        savingsPercentage: null,
        inStock: false,
        isOutOfStock: false,
        fetchedAt: null,
        alternatives: [],
      };
    }

    const q = getQueryForEs(prod);
    const searchResults = liveSearches[q] || extraAltByIdx[idx] || [];
    const directItem = prod.asinES ? liveItems[prod.asinES.trim().toUpperCase()] : undefined;
    const baseItem =
      directItem || searchResults.find((item) => item.in_stock && !item.is_out_of_stock) || searchResults[0] || null;

    const vars = variationsByIdx[idx] || [];
    const selectedVarAsin = selectedVarByIdx[idx];
    const activeVar = selectedVarAsin ? vars.find((v) => v.asin === selectedVarAsin) || null : null;

    if (activeVar) {
      const alts = searchResults.filter(
        (item) => item.in_stock && !item.is_out_of_stock && item.asin !== activeVar.asin
      );
      return {
        live: true,
        asin: activeVar.asin,
        url: activeVar.detail_page_url || fallbackUrl,
        imageUrl: activeVar.image_url || baseItem?.image_large_url || baseItem?.image_medium_url || null,
        priceDisplay: activeVar.price_display || null,
        listPriceDisplay: activeVar.list_price_display || null,
        savingsPercentage: activeVar.savings_percentage || null,
        inStock: Boolean(activeVar.in_stock && !activeVar.is_out_of_stock),
        isOutOfStock: Boolean(activeVar.is_out_of_stock),
        fetchedAt: baseItem?.fetched_at || null,
        alternatives: alts.slice(0, 2),
      };
    }

    if (!baseItem) {
      return {
        live: false,
        asin: null,
        url: fallbackUrl,
        imageUrl: null,
        priceDisplay: null,
        listPriceDisplay: null,
        savingsPercentage: null,
        inStock: false,
        isOutOfStock: false,
        fetchedAt: null,
        alternatives: [],
      };
    }

    const alts = searchResults.filter(
      (item) => item.in_stock && !item.is_out_of_stock && item.asin !== baseItem.asin
    );

    return {
      live: true,
      asin: baseItem.asin,
      url: baseItem.detail_page_url || fallbackUrl,
      imageUrl: baseItem.image_large_url || baseItem.image_medium_url || null,
      priceDisplay: baseItem.price_display || null,
      listPriceDisplay: baseItem.list_price_display || null,
      savingsPercentage: baseItem.savings_percentage || null,
      inStock: Boolean(baseItem.in_stock && !baseItem.is_out_of_stock),
      isOutOfStock: Boolean(baseItem.is_out_of_stock),
      fetchedAt: baseItem.fetched_at || null,
      alternatives: alts.slice(0, 2),
    };
  }

  function renderPriceBlock(offer: ResolvedOffer, compact = false) {
    if (region !== "ES" || !offer.live) return null;

    if (offer.isOutOfStock) {
      return (
        <div className={compact ? "mt-1.5" : "mt-3"}>
          <div className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-extrabold text-amber-900">
            <span aria-hidden>⚠️</span>
            <span>Temporalmente sin stock</span>
          </div>
          {!compact && offer.alternatives.length > 0 && (
            <div className="mt-2.5 rounded-xl border border-amber-200/80 bg-amber-50/50 p-3">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-900">
                Alternativas disponibles ahora en Amazon.es:
              </p>
              <div className="mt-2 space-y-2">
                {offer.alternatives.map((alt) => (
                  <a
                    key={alt.asin}
                    href={alt.detail_page_url || `https://www.amazon.es/dp/${alt.asin}?tag=${AMAZON_TAG_ES}`}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    className="flex items-center justify-between gap-2.5 rounded-lg border border-amber-200 bg-white p-2 text-xs transition hover:border-sky-400"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      {(alt.image_medium_url || alt.image_large_url) && (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={alt.image_medium_url || alt.image_large_url || ""}
                          alt={alt.title || alt.asin}
                          loading="lazy"
                          className="h-9 w-9 shrink-0 rounded border border-slate-200 bg-white object-contain p-0.5"
                        />
                      )}
                      <span className="line-clamp-1 font-bold text-[#0b1220]">{alt.title || alt.asin}</span>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      {alt.price_display && (
                        <span className="font-display text-xs font-extrabold text-[#0b1220]">{alt.price_display}</span>
                      )}
                      <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-800">
                        ✓ En stock
                      </span>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      );
    }

    if (!offer.priceDisplay) return null;

    return (
      <div className={`flex flex-wrap items-center gap-2 ${compact ? "mt-1.5" : "mt-3"}`}>
        <span
          className={`font-display font-extrabold text-[#0b1220] ${
            compact ? "text-base" : "text-xl sm:text-2xl"
          }`}
        >
          {offer.priceDisplay}
        </span>
        {offer.listPriceDisplay && offer.listPriceDisplay !== offer.priceDisplay && (
          <span className="text-xs font-semibold text-slate-400 line-through">{offer.listPriceDisplay}</span>
        )}
        {offer.savingsPercentage && offer.savingsPercentage > 0 && (
          <span className="rounded-full border border-emerald-200 bg-emerald-100 px-2 py-0.5 text-[11px] font-extrabold text-emerald-800">
            -{offer.savingsPercentage}%
          </span>
        )}
        {offer.inStock && (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
            ✓ En stock
          </span>
        )}
      </div>
    );
  }

  function renderVariationSelector(idx: number, offer: ResolvedOffer) {
    const vars = variationsByIdx[idx];
    if (region !== "ES" || !vars || vars.length <= 1) return null;

    const currentAsin = selectedVarByIdx[idx] || offer.asin;

    return (
      <div className="mt-3">
        <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
          Capacidad / Variante en Amazon.es:
        </p>
        <div className="flex flex-wrap gap-1.5">
          {vars.slice(0, 6).map((v) => {
            const isSelected = currentAsin === v.asin;
            const label = extractCapacityLabel(v);
            return (
              <button
                key={v.asin}
                type="button"
                onClick={() => setSelectedVarByIdx((prev) => ({ ...prev, [idx]: v.asin }))}
                className={`cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                  isSelected
                    ? "border-[#0284c7] bg-[#0284c7] text-white shadow-2xs"
                    : "border-slate-200 bg-slate-50 text-[#0b1220] hover:border-sky-400 hover:bg-sky-50"
                }`}
              >
                <span>{label}</span>
                {v.price_display && (
                  <span className={`ml-1.5 ${isSelected ? "text-sky-100" : "text-[#0369a1]"}`}>
                    {v.price_display}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const latestFetchedAtIso = useMemo(() => {
    if (region !== "ES" || !bundleLive) return null;
    for (let i = 0; i < products.length; i++) {
      const o = resolveOffer(products[i], i);
      if (o.fetchedAt) return o.fetchedAt;
    }
    return null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [region, bundleLive, liveItems, liveSearches, products]);

  const formattedFetchedAt = formatFetchedAtEs(latestFetchedAtIso);

  if (variant === "mobile-sticky") {
    if (stickyDismissed) return null;
    const primary = products[0];
    const offer = resolveOffer(primary, 0);
    return (
      <div
        aria-label="Mejor oferta en Amazon"
        className={`fixed inset-x-0 bottom-0 z-40 border-t border-sky-300/60 bg-[#060b14]/95 px-3.5 py-2.5 text-white shadow-2xl backdrop-blur-md transition-transform duration-300 lg:hidden ${
          stickyVisible ? "translate-y-0" : "translate-y-full pointer-events-none"
        }`}
      >
        <div className="mx-auto flex max-w-xl items-center justify-between gap-2.5">
          {region === "ES" && offer.live && offer.imageUrl && (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white p-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={offer.imageUrl}
                alt={primary.name}
                loading="lazy"
                className="h-full w-full object-contain"
              />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#67e8f9]">
              {primary.badge || "🏆 #1 Recomendado"} · {storeName}
            </p>
            <p className="truncate font-display text-xs font-bold text-white">{primary.name}</p>
            {region === "ES" && offer.live && offer.priceDisplay && !offer.isOutOfStock && (
              <p className="mt-0.5 flex items-center gap-1.5 text-[11px] font-extrabold text-emerald-300">
                <span>{offer.priceDisplay}</span>
                {offer.savingsPercentage && offer.savingsPercentage > 0 && (
                  <span className="rounded bg-emerald-500/25 px-1 text-[10px]">-{offer.savingsPercentage}%</span>
                )}
              </p>
            )}
          </div>
          <a
            href={offer.url}
            target="_blank"
            rel="nofollow sponsored noopener noreferrer"
            className="shrink-0 rounded-full bg-gradient-to-r from-[#67e8f9] to-[#22d3ee] px-3.5 py-2 font-display text-xs font-extrabold text-[#06131f] shadow-sm"
          >
            Ver precio →
          </a>
          <button
            type="button"
            aria-label="Ocultar barra de oferta"
            onClick={() => setStickyDismissed(true)}
            className="grid h-7 w-7 shrink-0 cursor-pointer place-items-center rounded-full bg-white/10 text-xs text-slate-300 hover:bg-white/20"
          >
            ✕
          </button>
        </div>
      </div>
    );
  }

  if (variant === "inline") {
    const primary = products[0];
    const offer = resolveOffer(primary, 0);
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
              onClick={() => chooseRegion("ES")}
              className={`cursor-pointer rounded-full px-1.5 py-0.5 transition ${
                region === "ES" ? "bg-[#0284c7] font-extrabold text-white" : "hover:text-sky-700"
              }`}
            >
              🇪🇸 ES
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={() => chooseRegion("US")}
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
            <ProductPhoto src={offer.imageUrl} alt={primary.name} fallbackName={primary.name} size="md" />
            <div className="min-w-0">
              <h3 className="font-display text-base font-extrabold leading-snug text-[#0b1220] sm:text-lg">
                {primary.name}
              </h3>
              {(primary.summary || primary.idealFor) && (
                <p className="mt-1 text-xs leading-relaxed text-[#475569] sm:text-sm">
                  {primary.summary || `Ideal para: ${primary.idealFor}`}
                </p>
              )}
              {renderPriceBlock(offer, false)}
              {renderVariationSelector(0, offer)}
            </div>
          </div>
          <a
            href={offer.url}
            target="_blank"
            rel="nofollow sponsored noopener noreferrer"
            className="btn btn-electric shrink-0 px-5 py-3 text-xs sm:text-sm"
          >
            <span>{primary.ctaLabel || `Ver en ${storeName}`}</span>
            <span aria-hidden>→</span>
          </a>
        </div>

        {region === "ES" && offer.live && offer.priceDisplay && formattedFetchedAt && (
          <p className="mt-3 border-t border-sky-200/70 pt-2 text-[10px] text-slate-500">
            Precio y disponibilidad en Amazon.es consultados el {formattedFetchedAt} (tag {activeTag}). Sujetos a
            cambios en Amazon.
          </p>
        )}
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
              onClick={() => chooseRegion("ES")}
              className={`cursor-pointer ${region === "ES" ? "font-extrabold text-[#0284c7] underline" : ""}`}
            >
              🇪🇸 ES
            </button>
            <span>·</span>
            <button
              type="button"
              onClick={() => chooseRegion("US")}
              className={`cursor-pointer ${region === "US" ? "font-extrabold text-[#0284c7] underline" : ""}`}
            >
              🇺🇸 US
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {products.slice(0, 3).map((prod, idx) => {
            const offer = resolveOffer(prod, idx);
            return (
              <div key={`${prod.name}-${idx}`} className="rounded-xl border border-[var(--line)] bg-white p-3.5">
                <div className="flex items-start gap-2.5">
                  <ProductPhoto src={offer.imageUrl} alt={prod.name} fallbackName={prod.name} size="sm" />
                  <div className="min-w-0 flex-1">
                    {prod.badge && (
                      <span className="inline-block rounded-md bg-sky-100 px-2 py-0.5 text-[10px] font-extrabold text-sky-950">
                        {prod.badge}
                      </span>
                    )}
                    <p className="mt-1 text-xs font-extrabold leading-snug text-[#0b1220]">{prod.name}</p>
                    {renderPriceBlock(offer, true)}
                  </div>
                </div>
                <a
                  href={offer.url}
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#0284c7] px-3 py-2 text-xs font-extrabold text-white transition hover:bg-[#0369a1]"
                >
                  <span>Ver precio en {storeName}</span>
                  <span>→</span>
                </a>
              </div>
            );
          })}
        </div>

        <p className="mt-3 text-[10px] leading-relaxed text-[var(--muted)]">
          Enlaces de afiliado de Amazon ({activeTag}). Sin coste adicional para ti.
          {region === "ES" && bundleLive && formattedFetchedAt
            ? ` Precios ES consultados el ${formattedFetchedAt}.`
            : ""}
        </p>
      </div>
    );
  }

  // Multi-product rich layout: showcase | verdict | vs
  const showViewToggle = products.length > 1;
  const gridColsClass =
    products.length === 3 ? "md:grid-cols-2 lg:grid-cols-3" : "md:grid-cols-2";

  return (
    <section id="productos-recomendados" className="my-10 scroll-mt-24">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Selección Verificada</p>
          <h2 className="mt-1.5 font-display text-2xl font-extrabold text-[#0b1220] sm:text-3xl">{sectionTitle}</h2>
          <p className="mt-1.5 max-w-2xl text-sm text-[var(--muted)]">{sectionSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {showViewToggle && (
            <div
              role="group"
              aria-label="Cambiar vista de productos"
              className="inline-flex items-center rounded-full border border-[var(--line)] bg-[#f8fafc] p-1 text-xs font-bold text-[#0b1220]"
            >
              <button
                type="button"
                onClick={() => setViewMode("cards")}
                className={`cursor-pointer rounded-full px-3 py-1 transition ${
                  viewMode === "cards" ? "bg-[#0b1220] text-white shadow-2xs" : "hover:text-[#0284c7]"
                }`}
              >
                Tarjetas
              </button>
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`cursor-pointer rounded-full px-3 py-1 transition ${
                  viewMode === "table" ? "bg-[#0b1220] text-white shadow-2xs" : "hover:text-[#0284c7]"
                }`}
              >
                Tabla Comparativa
              </button>
            </div>
          )}

          <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[#f8fafc] px-3 py-1.5 text-xs font-bold text-[#0b1220]">
            <span>Tienda Amazon:</span>
            <button
              type="button"
              onClick={() => chooseRegion("ES")}
              className={`cursor-pointer rounded-full px-2.5 py-0.5 transition ${
                region === "ES" ? "bg-[#0284c7] text-white" : "hover:text-[#0284c7]"
              }`}
            >
              🇪🇸 España
            </button>
            <button
              type="button"
              onClick={() => chooseRegion("US")}
              className={`cursor-pointer rounded-full px-2.5 py-0.5 transition ${
                region === "US" ? "bg-[#0284c7] text-white" : "hover:text-[#0284c7]"
              }`}
            >
              🇺🇸 USA / Latam
            </button>
          </div>
        </div>
      </div>

      {viewMode === "table" && showViewToggle ? (
        <div className="overflow-x-auto rounded-2xl border border-[var(--line)] bg-white shadow-xs">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[var(--line)] bg-[#f8fafc] text-[11px] font-extrabold uppercase tracking-wider text-[#334155]">
                <th className="px-4 py-3.5">Unidad</th>
                <th className="px-4 py-3.5">Puntos Clave / Ideal para</th>
                <th className="px-4 py-3.5">Disponibilidad ({storeName})</th>
                <th className="px-4 py-3.5 text-right">Enlace</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              {products.map((prod, idx) => {
                const offer = resolveOffer(prod, idx);
                const specEntries = prod.specs ? Object.entries(prod.specs).slice(0, 3) : [];
                return (
                  <tr key={`${prod.name}-${idx}`} className="transition hover:bg-[#f8fbff]">
                    <td className="px-4 py-4 align-top">
                      <div className="flex items-start gap-3">
                        <ProductPhoto src={offer.imageUrl} alt={prod.name} fallbackName={prod.name} size="sm" />
                        <div className="min-w-0">
                          {prod.badge && (
                            <span className="inline-block rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-extrabold text-sky-950">
                              {prod.badge}
                            </span>
                          )}
                          <p className="mt-1 font-display text-sm font-extrabold text-[#0b1220]">{prod.name}</p>
                          {renderVariationSelector(idx, offer)}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 align-top text-xs text-[#334155]">
                      {specEntries.length > 0 ? (
                        <ul className="space-y-1">
                          {specEntries.map(([k, v]) => (
                            <li key={k}>
                              <span className="font-semibold text-[var(--muted)]">{k}:</span>{" "}
                              <span className="font-bold text-[#0b1220]">{v}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="leading-relaxed">{prod.idealFor || prod.summary || "Almacenamiento externo"}</p>
                      )}
                    </td>
                    <td className="px-4 py-4 align-top">
                      {region === "ES" && offer.live && (offer.priceDisplay || offer.isOutOfStock) ? (
                        renderPriceBlock(offer, true)
                      ) : (
                        <span className="text-xs font-semibold text-[var(--muted)]">
                          Consultar en {storeName}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-4 text-right align-top">
                      <a
                        href={offer.url}
                        target="_blank"
                        rel="nofollow sponsored noopener noreferrer"
                        className="btn btn-primary px-4 py-2 text-xs"
                      >
                        <span>Ver en {storeName}</span>
                        <span aria-hidden>→</span>
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className={`grid gap-5 ${gridColsClass}`}>
          {products.map((prod, idx) => {
            const offer = resolveOffer(prod, idx);
            return (
              <div
                key={`${prod.name}-${idx}`}
                className="flex flex-col justify-between rounded-2xl border border-[var(--line)] bg-white p-5 shadow-xs transition hover:border-sky-400 hover:shadow-md"
              >
                <div>
                  <div className="flex items-start gap-3.5">
                    <ProductPhoto src={offer.imageUrl} alt={prod.name} fallbackName={prod.name} size="lg" />
                    <div className="min-w-0 flex-1">
                      {prod.badge && (
                        <span className="inline-block rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] font-extrabold text-sky-950">
                          {prod.badge}
                        </span>
                      )}
                      <h3 className="mt-1 font-display text-lg font-extrabold leading-snug text-[#0b1220]">
                        {prod.name}
                      </h3>
                      {renderPriceBlock(offer, false)}
                    </div>
                  </div>

                  {renderVariationSelector(idx, offer)}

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

                  {prod.pros?.length || prod.cons?.length ? (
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
                    href={offer.url}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    className="btn btn-primary w-full py-2.5 text-sm"
                  >
                    <span>{prod.ctaLabel || `Comprobar precio en ${storeName}`}</span>
                    <span aria-hidden>→</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <p className="mt-3 text-xs text-[var(--muted)]">
        Transparencia editorial: enlaces patrocinados del programa de Afiliados de Amazon ({activeTag}).
        {region === "ES" && bundleLive && formattedFetchedAt
          ? ` Precios y disponibilidad en Amazon.es consultados el ${formattedFetchedAt}; sujetos a cambios en Amazon.`
          : ` Consulta precios y disponibilidad actualizados directamente en ${storeName}.`}
      </p>
    </section>
  );
}

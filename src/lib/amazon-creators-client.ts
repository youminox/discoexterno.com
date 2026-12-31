import { AMAZON_TAG_ES, type AmazonStoreRegion } from "@/lib/amazon";

const AMAZON_PRODUCTS_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";

const ASIN_RE = /^[A-Z0-9]{10}$/;
const CACHE_TTL_MS = 10 * 60 * 1000;

export interface AmazonLiveItem {
  asin: string;
  country: string;
  partner_tag: string;
  marketplace: string;
  title: string | null;
  detail_page_url: string | null;
  image_large_url: string | null;
  image_medium_url: string | null;
  price_amount: number | null;
  price_currency: string | null;
  price_display: string | null;
  savings_amount: number | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  availability_type: string | null;
  availability_message: string | null;
  is_buy_box_winner: boolean | null;
  merchant_name: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
  fetched_at: string;
  expires_at: string;
}

export interface AmazonVariationItem {
  asin: string;
  title: string | null;
  label: string;
  attributes: Record<string, string>;
  detail_page_url: string;
  image_url: string | null;
  price_amount: number | null;
  price_display: string | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
}

export interface AmazonBundleRequest {
  asins?: string[];
  searchQueries?: string[];
  variationAsin?: string;
  country?: AmazonStoreRegion;
  partnerTag?: string;
}

export interface AmazonBundleResponse {
  ok: boolean;
  live: boolean;
  country: AmazonStoreRegion;
  partner_tag: string;
  reason?: string;
  items: Record<string, AmazonLiveItem>;
  searches: Record<string, AmazonLiveItem[]>;
  dimensions: string[];
  variations: AmazonVariationItem[];
}

export interface AmazonVariationsResponse {
  ok: boolean;
  live: boolean;
  asin: string;
  dimensions: string[];
  variations: AmazonVariationItem[];
}

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const itemCache = new Map<string, CacheEntry<AmazonLiveItem>>();
const searchCache = new Map<string, CacheEntry<AmazonLiveItem[]>>();
const variationsCache = new Map<
  string,
  CacheEntry<{ dimensions: string[]; variations: AmazonVariationItem[] }>
>();

const inFlightBundles = new Map<string, Promise<AmazonBundleResponse>>();
const inFlightVariations = new Map<string, Promise<AmazonVariationsResponse>>();
const inFlightSearches = new Map<string, Promise<AmazonLiveItem[]>>();

function normalizeAsin(asin?: string | null): string | null {
  if (!asin) return null;
  const clean = asin.trim().toUpperCase();
  return ASIN_RE.test(clean) ? clean : null;
}

function normalizeQuery(q?: string | null): string {
  return (q || "").trim().replace(/\s+/g, " ");
}

function getFresh<T>(map: Map<string, CacheEntry<T>>, key: string): T | null {
  const entry = map.get(key);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    map.delete(key);
    return null;
  }
  return entry.value;
}

function setFresh<T>(map: Map<string, CacheEntry<T>>, key: string, value: T): void {
  map.set(key, { value, expiresAt: Date.now() + CACHE_TTL_MS });
}

export function formatFetchedAtEs(iso?: string | null): string | null {
  if (!iso) return null;
  try {
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return null;
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Europe/Madrid",
    }).format(dt);
  } catch {
    return null;
  }
}

export function extractCapacityLabel(variation: AmazonVariationItem): string {
  const attrValues = Object.values(variation.attributes || {}).filter(Boolean);
  if (attrValues.length > 0) {
    return attrValues.join(" · ");
  }
  const source = `${variation.label || ""} ${variation.title || ""}`;
  const capMatch = source.match(/\b(\d+(?:[.,]\d+)?\s*(?:TB|GB))\b/i);
  if (capMatch) {
    return capMatch[1].toUpperCase().replace(/\s+/g, "");
  }
  return (variation.label || variation.asin).slice(0, 26);
}

/**
 * Deduplicated, in-memory cached client for Amazon Creators API (ES only).
 * Supports GetItems (`asins`), SearchItems (`search_queries`, up to 6), and GetVariations (`variation_asin`).
 */
export async function fetchAmazonBundle(
  req: AmazonBundleRequest
): Promise<AmazonBundleResponse> {
  const country: AmazonStoreRegion = req.country === "US" ? "US" : "ES";
  const partnerTag = req.partnerTag || AMAZON_TAG_ES;

  const empty: AmazonBundleResponse = {
    ok: true,
    live: false,
    country,
    partner_tag: partnerTag,
    items: {},
    searches: {},
    dimensions: [],
    variations: [],
  };

  if (country !== "ES") {
    return empty;
  }

  const uniqueAsins = Array.from(
    new Set((req.asins || []).map((a) => normalizeAsin(a)).filter((a): a is string => Boolean(a)))
  ).slice(0, 10);

  const uniqueQueries = Array.from(
    new Set((req.searchQueries || []).map((q) => normalizeQuery(q)).filter(Boolean))
  ).slice(0, 6);

  const varAsin = normalizeAsin(req.variationAsin) || "";

  if (uniqueAsins.length === 0 && uniqueQueries.length === 0 && !varAsin) {
    return empty;
  }

  const items: Record<string, AmazonLiveItem> = {};
  const missingAsins: string[] = [];
  for (const a of uniqueAsins) {
    const cached = getFresh(itemCache, `${country}:${partnerTag}:${a}`);
    if (cached) items[a] = cached;
    else missingAsins.push(a);
  }

  const searches: Record<string, AmazonLiveItem[]> = {};
  const missingQueries: string[] = [];
  for (const q of uniqueQueries) {
    const cached = getFresh(searchCache, `${country}:${partnerTag}:${q.toLowerCase()}`);
    if (cached) searches[q] = cached;
    else missingQueries.push(q);
  }

  let dimensions: string[] = [];
  let variations: AmazonVariationItem[] = [];
  let missingVarAsin = "";
  if (varAsin) {
    const cachedVar = getFresh(variationsCache, `${country}:${partnerTag}:${varAsin}`);
    if (cachedVar) {
      dimensions = cachedVar.dimensions;
      variations = cachedVar.variations;
    } else {
      missingVarAsin = varAsin;
    }
  }

  if (missingAsins.length === 0 && missingQueries.length === 0 && !missingVarAsin) {
    const hasLive =
      Object.keys(items).length > 0 ||
      Object.values(searches).some((arr) => arr.length > 0) ||
      variations.length > 0;
    return {
      ok: true,
      live: hasLive,
      country,
      partner_tag: partnerTag,
      items,
      searches,
      dimensions,
      variations,
    };
  }

  const flightKey = JSON.stringify({
    c: country,
    t: partnerTag,
    a: [...missingAsins].sort(),
    q: [...missingQueries].sort(),
    v: missingVarAsin,
  });

  let promise = inFlightBundles.get(flightKey);
  if (!promise) {
    promise = (async (): Promise<AmazonBundleResponse> => {
      try {
        const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "bundle",
            country: "ES",
            partner_tag: partnerTag,
            asins: missingAsins,
            search_queries: missingQueries,
            variation_asin: missingVarAsin || undefined,
          }),
        });
        if (!res.ok) return empty;
        const data = (await res.json().catch(() => null)) as Partial<AmazonBundleResponse> | null;
        if (!data || !data.ok) return empty;

        const fetchedItems = (data.items || {}) as Record<string, AmazonLiveItem>;
        for (const [asinKey, item] of Object.entries(fetchedItems)) {
          if (item && item.asin) {
            setFresh(itemCache, `${country}:${partnerTag}:${asinKey.toUpperCase()}`, item);
          }
        }

        const fetchedSearches = (data.searches || {}) as Record<string, AmazonLiveItem[]>;
        for (const [qKey, list] of Object.entries(fetchedSearches)) {
          if (Array.isArray(list)) {
            setFresh(searchCache, `${country}:${partnerTag}:${qKey.toLowerCase()}`, list);
            for (const item of list) {
              if (item?.asin) {
                setFresh(itemCache, `${country}:${partnerTag}:${item.asin.toUpperCase()}`, item);
              }
            }
          }
        }

        const fetchedDims = Array.isArray(data.dimensions) ? data.dimensions : [];
        const fetchedVars = Array.isArray(data.variations) ? data.variations : [];
        if (missingVarAsin) {
          setFresh(variationsCache, `${country}:${partnerTag}:${missingVarAsin}`, {
            dimensions: fetchedDims,
            variations: fetchedVars,
          });
        }

        return {
          ok: true,
          live: Boolean(data.live),
          country,
          partner_tag: data.partner_tag || partnerTag,
          reason: data.reason,
          items: fetchedItems,
          searches: fetchedSearches,
          dimensions: fetchedDims,
          variations: fetchedVars,
        };
      } catch {
        return empty;
      } finally {
        inFlightBundles.delete(flightKey);
      }
    })();
    inFlightBundles.set(flightKey, promise);
  }

  const fetched = await promise;
  const mergedItems: Record<string, AmazonLiveItem> = { ...items, ...fetched.items };
  const mergedSearches: Record<string, AmazonLiveItem[]> = { ...searches, ...fetched.searches };
  const mergedDimensions = missingVarAsin ? fetched.dimensions : dimensions;
  const mergedVariations = missingVarAsin ? fetched.variations : variations;

  const hasLive =
    Boolean(fetched.live) ||
    Object.keys(mergedItems).length > 0 ||
    Object.values(mergedSearches).some((arr) => arr.length > 0) ||
    mergedVariations.length > 0;

  return {
    ok: true,
    live: hasLive,
    country,
    partner_tag: partnerTag,
    reason: fetched.reason,
    items: mergedItems,
    searches: mergedSearches,
    dimensions: mergedDimensions,
    variations: mergedVariations,
  };
}

/**
 * Fetches GetVariations for a single ASIN in ES (used for 1TB / 2TB / 4TB / 5TB capacity selector).
 */
export async function fetchAmazonVariations(
  asin: string,
  partnerTag: string = AMAZON_TAG_ES
): Promise<AmazonVariationsResponse> {
  const cleanAsin = normalizeAsin(asin);
  if (!cleanAsin) {
    return { ok: true, live: false, asin: "", dimensions: [], variations: [] };
  }

  const cacheKey = `ES:${partnerTag}:${cleanAsin}`;
  const cached = getFresh(variationsCache, cacheKey);
  if (cached) {
    return {
      ok: true,
      live: cached.variations.length > 0,
      asin: cleanAsin,
      dimensions: cached.dimensions,
      variations: cached.variations,
    };
  }

  let promise = inFlightVariations.get(cacheKey);
  if (!promise) {
    promise = (async (): Promise<AmazonVariationsResponse> => {
      try {
        const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "variations",
            country: "ES",
            partner_tag: partnerTag,
            asin: cleanAsin,
          }),
        });
        if (!res.ok) {
          return { ok: false, live: false, asin: cleanAsin, dimensions: [], variations: [] };
        }
        const data = (await res.json().catch(() => null)) as {
          ok?: boolean;
          live?: boolean;
          dimensions?: string[];
          variations?: AmazonVariationItem[];
        } | null;
        const dimensions = Array.isArray(data?.dimensions) ? data.dimensions : [];
        const variations = Array.isArray(data?.variations) ? data.variations : [];
        setFresh(variationsCache, cacheKey, { dimensions, variations });
        return {
          ok: Boolean(data?.ok),
          live: variations.length > 0,
          asin: cleanAsin,
          dimensions,
          variations,
        };
      } catch {
        return { ok: false, live: false, asin: cleanAsin, dimensions: [], variations: [] };
      } finally {
        inFlightVariations.delete(cacheKey);
      }
    })();
    inFlightVariations.set(cacheKey, promise);
  }

  return promise;
}

/**
 * Searches Amazon.es via SearchItems (used to surface in-stock alternatives when an item is out of stock).
 */
export async function fetchAmazonSearch(
  keywords: string,
  limit = 4,
  partnerTag: string = AMAZON_TAG_ES
): Promise<AmazonLiveItem[]> {
  const cleanQuery = normalizeQuery(keywords);
  if (!cleanQuery) return [];

  const cacheKey = `ES:${partnerTag}:${cleanQuery.toLowerCase()}`;
  const cached = getFresh(searchCache, cacheKey);
  if (cached) return cached.slice(0, limit);

  let promise = inFlightSearches.get(cacheKey);
  if (!promise) {
    promise = (async (): Promise<AmazonLiveItem[]> => {
      try {
        const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "search",
            country: "ES",
            partner_tag: partnerTag,
            keywords: cleanQuery,
            limit: Math.min(Math.max(limit, 1), 6),
          }),
        });
        if (!res.ok) return [];
        const data = (await res.json().catch(() => null)) as {
          ok?: boolean;
          results?: AmazonLiveItem[];
        } | null;
        const results = Array.isArray(data?.results) ? data.results : [];
        setFresh(searchCache, cacheKey, results);
        return results;
      } catch {
        return [];
      } finally {
        inFlightSearches.delete(cacheKey);
      }
    })();
    inFlightSearches.set(cacheKey, promise);
  }

  const results = await promise;
  return results.slice(0, limit);
}

export const AMAZON_TAG_US = "charlielingan-20";
export const AMAZON_TAG_ES = "charlielingan-21";

export type AmazonStoreRegion = "ES" | "US";

export interface AmazonProductRecommendation {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  features: string[];
  categoryType: "ssd" | "hdd" | "consolas" | "mac" | "carcasas" | "nas";
  asinUS?: string;
  asinES?: string;
  queryUS: string;
  queryES: string;
  ctaLabel: string;
}

/**
 * Generates an official Amazon Affiliate link with automatic geolocation store support:
 * - Spain / Europe (ES): amazon.es with tag=charlielingan-21
 * - USA & Latin America (US): amazon.com with tag=charlielingan-20
 */
export function buildAmazonUrl(
  product: { asinES?: string; asinUS?: string; queryES?: string; queryUS?: string; query?: string },
  region: AmazonStoreRegion
): string {
  if (region === "ES") {
    if (product.asinES) {
      return `https://www.amazon.es/dp/${product.asinES}?tag=${AMAZON_TAG_ES}`;
    }
    const q = encodeURIComponent(product.queryES || product.query || "disco duro externo SSD USB-C");
    return `https://www.amazon.es/s?k=${q}&tag=${AMAZON_TAG_ES}`;
  }

  if (product.asinUS) {
    return `https://www.amazon.com/dp/${product.asinUS}?tag=${AMAZON_TAG_US}`;
  }
  const q = encodeURIComponent(product.queryUS || product.query || "external SSD portable hard drive USB-C");
  return `https://www.amazon.com/s?k=${q}&tag=${AMAZON_TAG_US}`;
}

/**
 * Detects whether the user is browsing from Spain/Europe or USA/LATAM
 * based on browser timezone and locale.
 * Defaults to "ES" during SSR since Spain is #1 in GSC clicks and AdSense volume.
 */
export function detectUserAmazonRegion(): AmazonStoreRegion {
  if (typeof window === "undefined") {
    return "ES";
  }
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const lang = (navigator.language || "").toLowerCase();
    if (tz.startsWith("America/")) {
      return "US";
    }
    if (
      tz === "Europe/Madrid" ||
      tz === "Atlantic/Canary" ||
      tz === "Europe/Ceuta" ||
      tz.startsWith("Europe/") ||
      lang === "es-es"
    ) {
      return "ES";
    }
    return "US";
  } catch {
    return "ES";
  }
}

export function getStoredOrDetectedAmazonRegion(): AmazonStoreRegion {
  if (typeof window === "undefined") return "ES";
  try {
    const saved = window.localStorage.getItem("de_amz_region");
    if (saved === "ES" || saved === "US") return saved;
  } catch {
    // ignore storage errors
  }
  return detectUserAmazonRegion();
}

export function setStoredAmazonRegion(region: AmazonStoreRegion): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem("de_amz_region", region);
  } catch {
    // ignore storage errors
  }
  window.dispatchEvent(new CustomEvent("de-amz-region", { detail: region }));
}

export const DEFAULT_STORAGE_CATALOG: Record<string, AmazonProductRecommendation> = {
  SAMSUNG_T7_SHIELD: {
    id: "samsung-t7-shield",
    badge: "🏆 #1 SSD Portátil IP65",
    title: "Samsung T7 Shield 2 TB — SSD Externo USB 3.2 Gen 2 (1.050 MB/s)",
    subtitle: "Rendimiento sostenido superior en copias grandes, carcasa rugerizada IP65 contra agua y polvo y cifrado AES-256.",
    features: [
      "Hasta 1.050 MB/s lectura y 1.000 MB/s escritura sostenida estable",
      "Resistencia IP65 y caídas de hasta 3 metros sin partes móviles",
      "Compatible nativo con Windows, macOS, PS5, PS4, Xbox e iPhone Pro",
    ],
    categoryType: "ssd",
    queryES: "Samsung T7 Shield 2TB SSD externo USB-C IP65",
    queryUS: "Samsung T7 Shield 2TB Portable SSD USB 3.2 Gen 2 IP65",
    ctaLabel: "Ver precio en Amazon",
  },
  SANDISK_EXTREME_V2: {
    id: "sandisk-extreme-v2",
    badge: "⚡ Todoterreno USB-C 1050 MB/s",
    title: "SanDisk Extreme Portable SSD 2 TB — USB 3.2 Gen 2 IP65",
    subtitle: "Carcasa compacta con mosquetón integrado, cifrado por hardware AES-256 y velocidades de hasta 1.050 MB/s.",
    features: [
      "Hasta 1.050 MB/s de lectura y 1.000 MB/s de escritura NVMe",
      "Certificación IP65 contra agua/polvo y caídas de hasta 3 metros",
      "Ideal para Mac, Windows, PS5 y edición en exteriores",
    ],
    categoryType: "ssd",
    queryES: "SanDisk Extreme SSD portatil 2TB USB-C IP65",
    queryUS: "SanDisk 2TB Extreme Portable SSD USB-C IP65",
    ctaLabel: "Ver precio en Amazon",
  },
  CRUCIAL_X9_PRO: {
    id: "crucial-x9-pro",
    badge: "🎬 Favorito Mac y Creadores",
    title: "Crucial X9 Pro 2 TB — SSD Externo Aluminio USB-C (Micron TLC)",
    subtitle: "Ultra compacto de 38 gramos con memoria Micron TLC, escritura sostenida constante y 5 años de garantía.",
    features: [
      "Chasis de aluminio anodizado con resistencia IP55",
      "Ideal para edición de vídeo 4K, Lightroom y Time Machine",
      "5 años de garantía oficial Micron",
    ],
    categoryType: "mac",
    queryES: "Crucial X9 Pro 2TB SSD externo portatil USB-C",
    queryUS: "Crucial X9 Pro 2TB Portable SSD USB-C",
    ctaLabel: "Ver oferta en Amazon",
  },
  WD_ELEMENTS_4TB: {
    id: "wd-elements-4tb",
    badge: "💾 Mejor Relación Capacidad/Precio",
    title: "WD Elements Portable 4 TB — Disco Duro Externo USB 3.0",
    subtitle: "Almacenamiento masivo de bolsillo sin fuente de alimentación externa para backups y grandes bibliotecas.",
    features: [
      "4 TB reales (~3,63 TiB útiles) por menos de la mitad que un SSD",
      "Conexión USB 3.2 Gen 1 retrocompatible con USB 2.0",
      "Plug & Play en Windows y fácilmente reformateable a exFAT/APFS",
    ],
    categoryType: "hdd",
    queryES: "WD Elements 4TB disco duro externo portatil USB 3.0",
    queryUS: "WD 4TB Elements Portable External Hard Drive USB 3.0",
    ctaLabel: "Ver en Amazon",
  },
  WD_BLACK_P10: {
    id: "wd-black-p10",
    badge: "🎮 Especial PS5 / PS4 / Xbox",
    title: "WD_BLACK P10 Game Drive 5 TB — Disco Externo Gaming",
    subtitle: "Capacidad para más de 120 juegos con carcasa metálica reforzada y compatibilidad total con consolas.",
    features: [
      "Ejecuta juegos de PS4 y Xbox One directo desde USB 3.0",
      "Archiva títulos de PS5 y Xbox Series X|S sin volver a descargar",
      "3 años de garantía oficial Western Digital",
    ],
    categoryType: "consolas",
    queryES: "WD BLACK P10 Game Drive 5TB disco externo consolas",
    queryUS: "WD_BLACK 5TB P10 Game Drive Portable External Hard Drive",
    ctaLabel: "Ver precio gaming",
  },
  UGREEN_NVME_USB4: {
    id: "ugreen-nvme-usb4",
    badge: "🔌 Carcasa NVMe M.2 Pro",
    title: "UGREEN Carcasa SSD M.2 NVMe USB-C Aluminio (10 Gbps / USB4)",
    subtitle: "Convierte cualquier SSD NVMe PCIe M.2 2280 en un disco externo ultrarrápido con disipación térmica.",
    features: [
      "Montaje rápido sin tornillos con pad térmico de silicona",
      "Compatible con protocolos UASP y TRIM para salud del SSD",
      "Cables USB-C y USB-A incluidos",
    ],
    categoryType: "carcasas",
    queryES: "UGREEN carcasa SSD M.2 NVMe USB-C aluminio disipador",
    queryUS: "UGREEN M.2 NVMe SSD Enclosure Aluminum USB-C",
    ctaLabel: "Ver carcasa en Amazon",
  },
  SYNOLOGY_NAS: {
    id: "synology-ds224",
    badge: "🛡️ Respaldo NAS 24/7",
    title: "Synology DiskStation DS224+ — Servidor NAS 2 Bahías",
    subtitle: "Nube privada doméstica o de estudio con redundancia RAID 1/SHR y copias automáticas de PC, Mac y móviles.",
    features: [
      "Procesador Intel Celeron de 4 núcleos y doble puerto LAN 1GbE",
      "Compatible con discos CMR WD Red Plus y Seagate IronWolf",
      "Sincronización automática multiplataforma y copias cifradas 3-2-1",
    ],
    categoryType: "nas",
    queryES: "Synology DiskStation DS224+ NAS 2 bahias",
    queryUS: "Synology 2-Bay DiskStation DS224+ NAS",
    ctaLabel: "Ver NAS en Amazon",
  },
};

export function inferCategoryType(text: string): AmazonProductRecommendation["categoryType"] {
  const low = text.toLowerCase();
  if (/ps4|ps5|xbox|switch|consola|gamer|juego/.test(low)) return "consolas";
  if (/mac|iphone|prores|video|foto|creador|time machine/.test(low)) return "mac";
  if (/carcasa|enclosure|dock|cable|nvme m\.2|adaptador/.test(low)) return "carcasas";
  if (/nas|synology|qnap|raid|backup|cifra|copia/.test(low)) return "nas";
  if (/hdd|sobremesa|elementos|canvio|passport|5tb|8tb|16tb/.test(low)) return "hdd";
  return "ssd";
}

#!/usr/bin/env node
/**
 * Builds data/seo-plan.json (JSONL, 1 JSON object per line, 1,600 items total):
 *   - 800 transactional + 800 informational across 7 silos
 *   - 0% slug / primaryKeyword cannibalization against the 58 surviving WP articles or within the 1,600 items
 *   - EXACTLY 20 flagship transactional items marked requiresImage: true (all in Day-1 Active Wave)
 *   - 320 Day-1 "indexed" items (20%: 160 transactional + 160 informational, releaseAt: "2026-12-12")
 *   - 1,280 "vault" items (80%: 640 transactional + 640 informational) scheduled uniformly day-by-day
 *     at 160/month (10% monthly, 5–6/day across 240 days: 2026-12-13..2027-08-09)
 *     in Round-Robin across silos and alternating transactional <-> informational.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const WP_DIR = path.join(ROOT, "content", "wp");
const OUT_PLAN = path.join(ROOT, "data", "seo-plan.json");
const LAUNCH_DATE = "2026-12-12";

function normKey(s) {
  return String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function slugify(s) {
  return String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 68);
}

// Load surviving 58 WP slugs & primaryKeywords to enforce 0% cannibalization
const wpSlugs = new Set();
const wpPaths = new Set();
const wpKeywords = new Set();
for (const f of fs.readdirSync(WP_DIR).filter((x) => x.endsWith(".json"))) {
  const doc = JSON.parse(fs.readFileSync(path.join(WP_DIR, f), "utf8"));
  wpSlugs.add(doc.slug);
  wpPaths.add(doc.path);
  wpKeywords.add(normKey(doc.primaryKeyword || doc.slug));
}

// =========================================================================
// 20 FLAGSHIP TRANSACTIONAL ARTICLES WITH GENERATED REALISTIC PHOTOGRAPHY
// (5 ssd, 4 hdd, 3 consolas, 3 mac, 2 carcasas, 2 nas, 1 formateo = 20)
// =========================================================================
const FLAGSHIP_20 = [
  // ssd-externos (5)
  {
    category: "ssd-externos",
    slug: "mejores-ssd-externos-portatiles-calidad-precio",
    title: "Mejores SSD Externos Portátiles Calidad-Precio: Comparativa Técnica",
    primaryKeyword: "mejores ssd externos portatiles calidad precio",
    imageSubject: "a sleek matte black rugged USB-C portable SSD and a brushed silver aluminum compact SSD side by side with a short braided USB-C cable",
    meta: { focus: "general-ssd", speed: "1.050–2.000 MB/s", iface: "USB 3.2 Gen 2 / Gen 2x2" },
  },
  {
    category: "ssd-externos",
    slug: "mejores-ssd-externos-usb4-thunderbolt-4",
    title: "Mejores SSD Externos USB4 y Thunderbolt 4 (40 Gbps): Análisis de Velocidad",
    primaryKeyword: "mejores ssd externos usb4 thunderbolt 4",
    imageSubject: "a high-performance finned CNC anodized dark-gray aluminum Thunderbolt 4 USB4 external SSD with heavy braided 40Gbps cable",
    meta: { focus: "usb4-tb4", speed: "2.800–3.800 MB/s", iface: "USB4 / Thunderbolt 4 (40 Gbps)" },
  },
  {
    category: "ssd-externos",
    slug: "samsung-t7-shield-vs-sandisk-extreme-v2",
    title: "Samsung T7 Shield vs SanDisk Extreme V2: Comparativa Real de Rendimiento",
    primaryKeyword: "samsung t7 shield vs sandisk extreme",
    imageSubject: "two compact ruggedized matte rubber portable external SSD drives resting at complementary angles beside braided USB-C cables",
    meta: { focus: "vs-ssd", speed: "1.050 MB/s", iface: "USB 3.2 Gen 2 (10 Gbps)" },
  },
  {
    category: "ssd-externos",
    slug: "mejores-ssd-externos-resistentes-golpes-agua-ip65",
    title: "Mejores SSD Externos Resistentes a Golpes y Agua (IP65 e IP68)",
    primaryKeyword: "mejores ssd externos resistentes golpes agua",
    imageSubject: "a rugged weather-sealed rubberized portable SSD with subtle water droplets on dark slate stone next to a camera lens cap",
    meta: { focus: "rugged-ssd", speed: "1.050–2.000 MB/s", iface: "IP65/IP68 + MIL-STD-810G" },
  },
  {
    category: "ssd-externos",
    slug: "mejores-ssd-externos-2tb-y-4tb-velocidad-sostenida",
    title: "Mejores SSD Externos de 2 TB y 4 TB: Velocidad Sostenida sin Caídas",
    primaryKeyword: "mejores ssd externos 2tb 4tb",
    imageSubject: "a slim graphite anodized aluminum 4TB portable SSD connected via braided USB-C cable to a modern aluminum laptop edge",
    meta: { focus: "high-cap-ssd", speed: "1.050–3.200 MB/s", iface: "USB-C 10–40 Gbps" },
  },
  // hdd-externos (4)
  {
    category: "hdd-externos",
    slug: "mejores-discos-duros-externos-4tb-y-5tb-portatiles",
    title: "Mejores Discos Duros Externos de 4 TB y 5 TB Portátiles Sin Enchufe",
    primaryKeyword: "mejores discos duros externos 4tb 5tb portatiles",
    imageSubject: "a sleek matte black 2.5-inch portable external hard drive with subtle geometric texture and USB cable on clean oak wood",
    meta: { focus: "portable-hdd-4-5tb", speed: "120–145 MB/s", iface: "USB 3.2 Gen 1 (5 Gbps)" },
  },
  {
    category: "hdd-externos",
    slug: "mejores-discos-duros-externos-sobremesa-8tb-a-24tb",
    title: "Mejores Discos Duros Externos de Sobremesa de 8 TB a 24 TB (CMR)",
    primaryKeyword: "mejores discos duros externos sobremesa 8tb 16tb 24tb",
    imageSubject: "a vertical matte black 3.5-inch desktop external hard drive tower with ventilated top grille beside a minimalist workstation monitor",
    meta: { focus: "desktop-hdd", speed: "180–260 MB/s", iface: "USB 3.2 Gen 1 + Fuente 12V" },
  },
  {
    category: "hdd-externos",
    slug: "wd-elements-vs-seagate-expansion-vs-toshiba-canvio",
    title: "WD Elements vs Seagate Expansion vs Toshiba Canvio: ¿Cuál Comprar?",
    primaryKeyword: "wd elements vs seagate expansion vs toshiba canvio",
    imageSubject: "three minimalist dark portable 2.5-inch external hard drives arranged cleanly in parallel formation on light gray studio surface",
    meta: { focus: "vs-hdd", speed: "120–140 MB/s", iface: "USB 3.0 / 3.2 Gen 1" },
  },
  {
    category: "hdd-externos",
    slug: "mejores-discos-duros-externos-2tb-calidad-precio",
    title: "Mejores Discos Duros Externos de 2 TB Calidad-Precio para Backups",
    primaryKeyword: "mejores discos duros externos 2tb calidad precio",
    imageSubject: "a compact matte dark-navy 2TB external hard drive next to a sleek protective EVA zip case on a sunlit studio desk",
    meta: { focus: "hdd-2tb", speed: "125–140 MB/s", iface: "USB 3.2 Gen 1" },
  },
  // consolas (3)
  {
    category: "consolas",
    slug: "mejores-discos-duros-y-ssd-externos-para-ps5",
    title: "Mejores Discos Duros y SSD Externos para PS5 y PS5 Pro",
    primaryKeyword: "mejores discos duros externos para ps5",
    imageSubject: "a sleek matte black and white gaming external SSD drive with subtle cool blue LED glow placed near a modern white game console",
    meta: { focus: "ps5-storage", speed: "135–1.050 MB/s", iface: "SuperSpeed USB 10 Gbps" },
  },
  {
    category: "consolas",
    slug: "mejores-discos-externos-y-tarjetas-expansion-xbox-series-x-s",
    title: "Mejores Discos Externos y Tarjetas de Expansión para Xbox Series X|S",
    primaryKeyword: "mejores discos externos xbox series x s",
    imageSubject: "a matte black metallic gaming external hard drive and a compact dark expansion storage card on a modern gaming desk",
    meta: { focus: "xbox-series", speed: "135–2.400 MB/s", iface: "USB 3.2 / CFexpress Expansion" },
  },
  {
    category: "consolas",
    slug: "mejores-ssd-externos-para-steam-deck-y-rog-ally",
    title: "Mejores SSD Externos y Mini NVMe USB-C para Steam Deck y ROG Ally",
    primaryKeyword: "mejores ssd externos steam deck rog ally",
    imageSubject: "an ultra-compact thumb-sized aluminum USB-C SSD drive with right-angle braided cable on a dark gaming desk mat",
    meta: { focus: "handheld-pc", speed: "1.000–2.000 MB/s", iface: "USB-C 10 Gbps" },
  },
  // mac-y-creadores (3)
  {
    category: "mac-y-creadores",
    slug: "mejores-ssd-externos-magsafe-prores-4k-iphone-pro",
    title: "Mejores SSD Externos MagSafe para Grabar ProRes 4K en iPhone 15 y 16 Pro",
    primaryKeyword: "mejores ssd externos magsafe prores iphone pro",
    imageSubject: "a slim circular magnetic aluminum portable SSD attached via short right-angle USB-C cable beside a modern titanium smartphone rig",
    meta: { focus: "magsafe-prores", speed: "1.000–2.000 MB/s", iface: "USB-C 10 Gbps ≥ 440 MB/s sostenidos" },
  },
  {
    category: "mac-y-creadores",
    slug: "mejores-discos-duros-externos-time-machine-macbook",
    title: "Mejores Discos Externos para Time Machine en MacBook Air y Pro (M1–M4)",
    primaryKeyword: "mejores discos externos time machine macbook",
    imageSubject: "a silver anodized aluminum external desktop and portable drive pair beside a closed silver minimalist aluminum laptop",
    meta: { focus: "time-machine", speed: "140–1.050 MB/s", iface: "USB-C / APFS nativo" },
  },
  {
    category: "mac-y-creadores",
    slug: "mejores-ssd-externos-fotografos-y-videografos-raw",
    title: "Mejores SSD Externos para Fotógrafos y Editores de Vídeo RAW 4K/8K",
    primaryKeyword: "mejores ssd externos fotografos videografos raw",
    imageSubject: "a rugged orange-bumpered aluminum external SSD next to a mirrorless full-frame camera and CFexpress memory card on dark walnut",
    meta: { focus: "creators-raw", speed: "1.050–3.800 MB/s", iface: "USB 3.2 Gen 2 / USB4" },
  },
  // carcasas-y-docking (2)
  {
    category: "carcasas-y-docking",
    slug: "mejores-carcasas-nvme-m2-usb-c-y-usb4-40gbps",
    title: "Mejores Carcasas NVMe M.2 USB-C (10 Gbps) y USB4 (40 Gbps) con Disipador",
    primaryKeyword: "mejores carcasas nvme m2 usb c usb4",
    imageSubject: "an open CNC milled aluminum M.2 NVMe SSD enclosure showing a bare M.2 solid state stick, blue thermal pad and precision heatsink",
    meta: { focus: "nvme-enclosure", speed: "1.000–3.800 MB/s", iface: "RTL9210B / ASM2464PD" },
  },
  {
    category: "carcasas-y-docking",
    slug: "mejores-estaciones-docking-clonadoras-discos-sata-nvme",
    title: "Mejores Estaciones Docking Clonadoras Dual-Bay para Discos SATA y NVMe",
    primaryKeyword: "mejores estaciones docking clonadoras discos duros",
    imageSubject: "a matte black dual-bay vertical hard drive docking station holding two bare metallic drives on a clean technical workbench",
    meta: { focus: "dock-cloner", speed: "500–1.000 MB/s", iface: "USB-C 10 Gbps + Clonado Offline" },
  },
  // nas-y-backups (2)
  {
    category: "nas-y-backups",
    slug: "mejores-servidores-nas-domesticos-2-y-4-bahias",
    title: "Mejores Servidores NAS Domésticos de 2 y 4 Bahías (Synology, QNAP y UGREEN)",
    primaryKeyword: "mejores servidores nas domesticos 2 4 bahias",
    imageSubject: "a compact matte black 4-bay home NAS server chassis with clean drive sleds and soft white status lights on an oak cabinet",
    meta: { focus: "home-nas", speed: "115–280 MB/s LAN", iface: "1GbE / 2.5GbE + RAID/SHR" },
  },
  {
    category: "nas-y-backups",
    slug: "mejores-discos-duros-para-nas-wd-red-plus-vs-seagate-ironwolf",
    title: "Mejores Discos Duros CMR para NAS: WD Red Plus vs Seagate IronWolf vs N300",
    primaryKeyword: "mejores discos duros para nas cmr",
    imageSubject: "two bare 3.5-inch internal NAS hard drives resting beside a pulled-out black NAS drive tray on a clean studio desk",
    meta: { focus: "nas-drives", speed: "180–265 MB/s CMR", iface: "SATA III 24/7 + Sensores RV" },
  },
  // formateo-y-soluciones (1)
  {
    category: "formateo-y-soluciones",
    slug: "mejores-pendrives-ssd-alta-velocidad-usb-c-y-usb-a",
    title: "Mejores Pendrives SSD de Alta Velocidad (USB-C + USB-A Dual) de 256 GB a 2 TB",
    primaryKeyword: "mejores pendrives ssd alta velocidad usb c",
    imageSubject: "two sleek brushed metal dual-connector USB-C and USB-A high-speed flash SSD sticks on a dark slate studio desk",
    meta: { focus: "ssd-pendrives", speed: "420–1.050 MB/s", iface: "USB 3.2 Gen 2 Dual" },
  },
];

// Quotas matching Master Plan exactly (800 transactional + 800 informational = 1,600)
const QUOTAS = {
  "ssd-externos": { transactional: 140, informational: 110 },
  "hdd-externos": { transactional: 130, informational: 100 },
  consolas: { transactional: 120, informational: 115 },
  "mac-y-creadores": { transactional: 115, informational: 105 },
  "carcasas-y-docking": { transactional: 115, informational: 105 },
  "nas-y-backups": { transactional: 105, informational: 115 },
  "formateo-y-soluciones": { transactional: 75, informational: 150 },
};

const buckets = {};
for (const cat of Object.keys(QUOTAS)) {
  buckets[cat] = { transactional: [], informational: [] };
}

const usedSlugs = new Set(wpSlugs);
const usedPaths = new Set(wpPaths);
const usedKeywords = new Set(wpKeywords);

function addItem(category, type, slug, title, primaryKeyword, extra = {}) {
  const cleanSlug = slugify(slug);
  const itemPath = `/${category}/${cleanSlug}/`;
  const nk = normKey(primaryKeyword);
  if (!cleanSlug || cleanSlug.length < 6) return false;
  if (usedSlugs.has(cleanSlug) || usedPaths.has(itemPath) || usedKeywords.has(nk)) return false;
  if (buckets[category][type].length >= QUOTAS[category][type]) return false;

  usedSlugs.add(cleanSlug);
  usedPaths.add(itemPath);
  usedKeywords.add(nk);
  buckets[category][type].push({
    category,
    type,
    slug: cleanSlug,
    path: itemPath,
    suggestedTitle: title,
    primaryKeyword,
    requiresImage: Boolean(extra.requiresImage),
    imageSubject: extra.imageSubject || null,
    meta: extra.meta || {},
  });
  return true;
}

// Seed the 20 Flagship Transactional items first
for (const f of FLAGSHIP_20) {
  const ok = addItem(f.category, "transactional", f.slug, f.title, f.primaryKeyword, {
    requiresImage: true,
    imageSubject: f.imageSubject,
    meta: f.meta,
  });
  if (!ok) throw new Error(`Flagship collision on ${f.slug}`);
}

// =========================================================================
// DOMAIN ENTITIES & STRUCTURED NON-CANNIBALIZING TOPIC GENERATORS
// =========================================================================

// 1. SSD EXTERNOS (target: 140 trans, 110 info)
const SSD_MODELS = [
  { id: "samsung-t7", name: "Samsung T7", speed: "1.050 MB/s", iface: "USB 3.2 Gen 2 (10 Gbps)", ip: "Aluminio compacto" },
  { id: "samsung-t7-shield", name: "Samsung T7 Shield", speed: "1.050 MB/s", iface: "USB 3.2 Gen 2 (10 Gbps)", ip: "IP65 + caídas 3 m" },
  { id: "samsung-t9", name: "Samsung T9", speed: "2.000 MB/s", iface: "USB 3.2 Gen 2x2 (20 Gbps)", ip: "Goma térmica + caídas 3 m" },
  { id: "sandisk-extreme-v2", name: "SanDisk Extreme V2", speed: "1.050 MB/s", iface: "USB 3.2 Gen 2 (10 Gbps)", ip: "IP65 + mosquetón" },
  { id: "sandisk-extreme-pro", name: "SanDisk Extreme Pro", speed: "2.000 MB/s", iface: "USB 3.2 Gen 2x2 (20 Gbps)", ip: "IP65 + aluminio forjado" },
  { id: "crucial-x9", name: "Crucial X9", speed: "1.050 MB/s", iface: "USB 3.2 Gen 2 (10 Gbps)", ip: "Compacto QLC/TLC" },
  { id: "crucial-x9-pro", name: "Crucial X9 Pro", speed: "1.050 MB/s", iface: "USB 3.2 Gen 2 (10 Gbps)", ip: "IP55 + aluminio Micron TLC" },
  { id: "crucial-x10-pro", name: "Crucial X10 Pro", speed: "2.100 MB/s", iface: "USB 3.2 Gen 2x2 (20 Gbps)", ip: "IP55 + aluminio" },
  { id: "kingston-xs1000", name: "Kingston XS1000", speed: "1.050 MB/s", iface: "USB 3.2 Gen 2 (10 Gbps)", ip: "Ultraligero 29 g" },
  { id: "kingston-xs2000", name: "Kingston XS2000", speed: "2.000 MB/s", iface: "USB 3.2 Gen 2x2 (20 Gbps)", ip: "IP55 con funda goma" },
  { id: "wd-my-passport-ssd", name: "WD My Passport SSD", speed: "1.050 MB/s", iface: "USB 3.2 Gen 2 (10 Gbps)", ip: "Metálico + AES-256" },
  { id: "wd-black-p40", name: "WD_BLACK P40 Game Drive", speed: "2.000 MB/s", iface: "USB 3.2 Gen 2x2 (20 Gbps)", ip: "RGB + caídas 2 m" },
  { id: "lexar-sl500", name: "Lexar SL500", speed: "2.000 MB/s", iface: "USB 3.2 Gen 2x2 (20 Gbps)", ip: "Ultradelgado 4,8 mm" },
  { id: "lexar-armor-700", name: "Lexar Armor 700", speed: "2.000 MB/s", iface: "USB 3.2 Gen 2x2 (20 Gbps)", ip: "IP66 + caídas 3 m" },
  { id: "adata-se880", name: "ADATA SE880", speed: "2.000 MB/s", iface: "USB 3.2 Gen 2x2 (20 Gbps)", ip: "Ultra compacto 31 g" },
  { id: "adata-sd810", name: "ADATA SD810", speed: "2.000 MB/s", iface: "USB 3.2 Gen 2x2 (20 Gbps)", ip: "IP68 + MIL-STD-810G" },
  { id: "corsair-ex100u", name: "Corsair EX100U", speed: "1.600 MB/s", iface: "USB 3.2 Gen 2x2 (20 Gbps)", ip: "Compacto 22 g" },
  { id: "lacie-rugged-ssd-pro", name: "LaCie Rugged SSD Pro", speed: "2.800 MB/s", iface: "Thunderbolt 3 / USB-C", ip: "IP67 + 2 toneladas" },
  { id: "owc-envoy-pro-fx", name: "OWC Envoy Pro FX", speed: "2.800 MB/s", iface: "Thunderbolt 3/4 + USB", ip: "IP67 aluminio disipador" },
  { id: "sabrent-rocket-nano-v2", name: "Sabrent Rocket Nano V2", speed: "1.500 MB/s", iface: "USB 3.2 Gen 2x2 (20 Gbps)", ip: "Aluminio CNC + silicona" },
  { id: "transcend-esd310c", name: "Transcend ESD310C", speed: "1.050 MB/s", iface: "USB-C + USB-A Dual", ip: "Formato pendrive 11 g" },
  { id: "transcend-esd380c", name: "Transcend ESD380C", speed: "2.000 MB/s", iface: "USB 3.2 Gen 2x2 (20 Gbps)", ip: "Funda silicona militar" },
  { id: "kioxia-exceria-plus", name: "Kioxia Exceria Plus Portable", speed: "1.050 MB/s", iface: "USB 3.2 Gen 2 (10 Gbps)", ip: "Aluminio BiCS FLASH" },
  { id: "pny-pro-elite-v2", name: "PNY Pro Elite V2", speed: "1.100 MB/s", iface: "USB 3.2 Gen 2 (10 Gbps)", ip: "Aluminio compacto" },
  { id: "sk-hynix-beetle-x31", name: "SK hynix Beetle X31", speed: "1.050 MB/s", iface: "USB 3.2 Gen 2 (10 Gbps)", ip: "DRAM integrada + aluminio" },
  { id: "sk-hynix-tube-t31", name: "SK hynix Tube T31", speed: "1.000 MB/s", iface: "USB-A 10 Gbps Stick", ip: "Formato stick sin cable" },
];

// Individual SSD reviews
for (const m of SSD_MODELS) {
  addItem(
    "ssd-externos",
    "transactional",
    `${m.id}-analisis-opiniones-velocidad`,
    `${m.name}: Análisis Real de Velocidad Sostenida, Temperatura y Opiniones`,
    `${m.name.toLowerCase()} analisis opiniones`,
    { meta: { model: m.name, speed: m.speed, iface: m.iface, ip: m.ip } }
  );
}
// Head-to-head SSD comparisons (45 distinct pairs)
const SSD_PAIRS = [
  [0, 1], [1, 2], [2, 4], [1, 6], [6, 7], [2, 7], [7, 9], [3, 6], [4, 7], [4, 9],
  [0, 8], [8, 9], [0, 10], [1, 10], [1, 13], [2, 12], [2, 13], [3, 10], [5, 6], [6, 8],
  [8, 12], [9, 11], [9, 14], [11, 2], [12, 14], [13, 15], [14, 15], [16, 8], [17, 18], [17, 2],
  [18, 19], [1, 24], [6, 24], [0, 24], [8, 20], [20, 25], [1, 22], [3, 22], [4, 21], [7, 13],
  [10, 6], [19, 9], [23, 8], [15, 1], [12, 6],
];
for (const [a, b] of SSD_PAIRS) {
  const A = SSD_MODELS[a];
  const B = SSD_MODELS[b];
  addItem(
    "ssd-externos",
    "transactional",
    `${A.id}-vs-${B.id}`,
    `${A.name} vs ${B.name}: Comparativa Técnica de Velocidad y Fiabilidad`,
    `${A.name.toLowerCase()} vs ${B.name.toLowerCase()}`,
    { meta: { modelA: A.name, modelB: B.name, speedA: A.speed, speedB: B.speed } }
  );
}
// SSD by capacity & use case (fill up to 140 transactional)
const SSD_CAP_USES = [
  ["mejores-ssd-externos-500gb-baratos", "Mejores SSD Externos de 500 GB Económicos para Uso Diario", "mejores ssd externos 500gb baratos"],
  ["mejores-ssd-externos-1tb-calidad-precio", "Mejores SSD Externos de 1 TB Calidad-Precio (10 Gbps y 20 Gbps)", "mejores ssd externos 1tb calidad precio"],
  ["mejores-ssd-externos-2tb-calidad-precio", "Mejores SSD Externos de 2 TB Calidad-Precio para Trabajo y Viaje", "mejores ssd externos 2tb calidad precio"],
  ["mejores-ssd-externos-4tb-profesionales", "Mejores SSD Externos de 4 TB Profesionales sin Caídas de Caché", "mejores ssd externos 4tb profesionales"],
  ["mejores-ssd-externos-8tb-gran-capacidad", "Mejores SSD Externos de 8 TB de Gran Capacidad para Estudios", "mejores ssd externos 8tb"],
  ["mejores-ssd-externos-usb-3-2-gen-2-10gbps", "Mejores SSD Externos USB 3.2 Gen 2 (10 Gbps) con Velocidad Real", "mejores ssd externos usb 3.2 gen 2 10gbps"],
  ["mejores-ssd-externos-usb-3-2-gen-2x2-20gbps", "Mejores SSD Externos USB 3.2 Gen 2x2 (20 Gbps) para PC Windows", "mejores ssd externos 20gbps usb 3.2 gen 2x2"],
  ["mejores-ssd-externos-thunderbolt-5-80gbps", "Mejores SSD Externos Thunderbolt 5 (80 Gbps) y Cuándo Valen la Pena", "mejores ssd externos thunderbolt 5"],
  ["mejores-ssd-externos-ultracompactos-bolsillo", "Mejores SSD Externos Ultracompactos de Bolsillo (Menos de 40 g)", "mejores ssd externos ultracompactos bolsillo"],
  ["mejores-ssd-externos-sin-cable-usb-c", "Mejores SSD Externos Tipo Pendrive sin Cable (USB-C Directo)", "mejores ssd externos sin cable usb c"],
  ["mejores-ssd-externos-con-dram-integrada", "Mejores SSD Externos con Caché DRAM Integrada para Escritura Intensa", "mejores ssd externos con dram"],
  ["mejores-ssd-externos-memoria-tlc-sin-qlc", "Mejores SSD Externos con Memoria NAND TLC (Evitando Caídas QLC)", "mejores ssd externos memoria tlc"],
  ["mejores-ssd-externos-cifrado-huella-pin", "Mejores SSD Externos con Lector de Huella y Teclado PIN Físico", "mejores ssd externos huella pin seguridad"],
  ["mejores-ssd-externos-para-android-y-tablets", "Mejores SSD Externos USB-C para Móviles Android y Tablets OTG", "mejores ssd externos para android"],
  ["mejores-ssd-externos-para-chromebook", "Mejores SSD Externos Compatibles con Chromebook sin Drivers", "mejores ssd externos chromebook"],
  ["mejores-ssd-externos-para-linux-y-ubuntu", "Mejores SSD Externos para Linux, Ubuntu y Máquinas Virtuales", "mejores ssd externos linux ubuntu"],
  ["mejores-ssd-externos-para-maquinas-virtuales", "Mejores SSD Externos para Ejecutar Máquinas Virtuales (VMware/Docker)", "mejores ssd externos maquinas virtuales"],
  ["mejores-ssd-externos-para-windows-to-go", "Mejores SSD Externos para Instalar y Arrancar Windows Portátil", "mejores ssd externos arrancar windows"],
  ["mejores-ssd-externos-para-programadores", "Mejores SSD Externos para Programadores, Repositorios y Contenedores", "mejores ssd externos programadores"],
  ["mejores-ssd-externos-para-arquitectos-autocad", "Mejores SSD Externos para Arquitectos, AutoCAD, Revit y BIM", "mejores ssd externos arquitectos autocad revit"],
  ["mejores-ssd-externos-para-produccion-musical", "Mejores SSD Externos para Producción Musical y Librerías Kontakt", "mejores ssd externos produccion musical kontakt"],
  ["mejores-ssd-externos-para-djs-rekordbox-serato", "Mejores SSD Externos para DJs con Rekordbox, Serato y Traktor", "mejores ssd externos dj rekordbox serato"],
  ["mejores-ssd-externos-para-viajes-y-mochila", "Mejores SSD Externos para Viajes, Exteriores y Mochila Fotográfica", "mejores ssd externos para viajes"],
  ["mejores-ssd-externos-para-oficina-y-teletrabajo", "Mejores SSD Externos para Teletrabajo y Oficinas Híbridas", "mejores ssd externos teletrabajo oficina"],
  ["mejores-ssd-externos-con-disipacion-pasiva", "Mejores SSD Externos con Chasis de Aluminio y Disipación Pasiva", "mejores ssd externos aluminio disipacion"],
  ["mejores-ssd-externos-economicos-menos-100-euros", "Mejores SSD Externos por Menos de 100 Euros: Calidad Real", "mejores ssd externos menos 100 euros"],
  ["mejores-ssd-externos-gama-media-100-a-200", "Mejores SSD Externos de 100 a 200 Euros (1 TB y 2 TB)", "mejores ssd externos 100 a 200 euros"],
  ["mejores-ssd-externos-para-laptops-ultrabook", "Mejores SSD Externos para Portátiles Ultrabook con Poco Espacio", "mejores ssd externos laptop ultrabook"],
  ["mejores-ssd-externos-para-smart-tv-grabacion", "Mejores SSD Externos de Bajo Consumo para Smart TV 4K", "mejores ssd externos smart tv"],
  ["mejores-ssd-externos-para-drones-dji-copias-campo", "Mejores SSD Externos para Descargar Vídeos de Drones DJI en Campo", "mejores ssd externos drones dji"],
  ["mejores-ssd-externos-para-gopro-camaras-accion", "Mejores SSD Externos para Respaldar Vídeos de GoPro e Insta360", "mejores ssd externos gopro insta360"],
  ["mejores-ssd-externos-con-5-anos-garantia", "Mejores SSD Externos con 5 Años de Garantía Oficial", "mejores ssd externos 5 anos garantia"],
  ["mejores-ssd-externos-samsung-gama-completa", "Gama de SSD Externos Samsung (T5 EVO vs T7 vs T7 Shield vs T9)", "mejores ssd externos samsung comparativa"],
  ["mejores-ssd-externos-crucial-x6-x9-x10", "Gama de SSD Externos Crucial (X6 vs X9 vs X9 Pro vs X10 Pro)", "mejores ssd externos crucial comparativa"],
  ["mejores-ssd-externos-sandisk-gama-completa", "Gama de SSD Externos SanDisk (Portable vs Extreme vs Extreme Pro)", "mejores ssd externos sandisk comparativa"],
  ["mejores-ssd-externos-kingston-gama-completa", "Gama de SSD Externos Kingston (XS1000 vs XS2000 vs IronKey)", "mejores ssd externos kingston comparativa"],
  ["mejores-ssd-externos-wd-my-passport-vs-black", "SSD Externos Western Digital: My Passport SSD vs WD_BLACK P40", "mejores ssd externos wd comparativa"],
  ["mejores-ssd-externos-lexar-gama-completa", "SSD Externos Lexar (SL500 vs SL600 vs Armor 700): Comparativa", "mejores ssd externos lexar comparativa"],
  ["mejores-ssd-externos-lacie-gama-creativa", "SSD Externos LaCie (Rugged SSD vs Rugged SSD Pro vs Mobile SSD)", "mejores ssd externos lacie comparativa"],
  ["mejores-ssd-externos-owc-profesionales", "SSD Externos OWC (Envoy Pro Mini vs Envoy Pro FX vs Express 1M2)", "mejores ssd externos owc comparativa"],
  ["mejores-ssd-externos-sabrent-rocket-gama", "SSD Externos Sabrent Rocket (Nano vs XTRM-Q vs Pro): Análisis", "mejores ssd externos sabrent comparativa"],
  ["mejores-ssd-externos-adata-gama-completa", "SSD Externos ADATA (SC610 vs SE880 vs SD810): Comparativa", "mejores ssd externos adata comparativa"],
  ["mejores-ssd-externos-transcend-gama-completa", "SSD Externos Transcend (ESD310C vs ESD360C vs ESD380C)", "mejores ssd externos transcend comparativa"],
  ["mejores-ssd-externos-corsair-ex100u-ex200u", "SSD Externos Corsair (EX100U vs EX200U MagSafe): Comparativa", "mejores ssd externos corsair comparativa"],
  ["mejores-ssd-externos-kioxia-pny-sk-hynix", "Alternativas Ocultas en SSD Externos: SK hynix, Kioxia y PNY", "mejores ssd externos sk hynix kioxia pny"],
  ["mejores-ssd-externos-para-copias-clientes-agencia", "Mejores SSD Externos para Entregar Proyectos a Clientes y Agencias", "mejores ssd externos entregar proyectos clientes"],
  ["mejores-ssd-externos-para-escaneo-3d-fotogrametria", "Mejores SSD Externos para Fotogrametría, Nubes de Puntos y 3D", "mejores ssd externos fotogrametria 3d"],
  ["mejores-ssd-externos-para-ia-modelos-locales", "Mejores SSD Externos Rápidos para Cargar Modelos IA y Datasets LLM", "mejores ssd externos modelos ia datasets"],
  ["mejores-ssd-externos-para-streaming-obs-grabacion", "Mejores SSD Externos para Grabar Directos en OBS a Alto Bitrate", "mejores ssd externos grabar obs streaming"],
  ["mejores-ssd-externos-para-edicion-podcast-multipista", "Mejores SSD Externos Silenciosos para Podcasts y Audio Multipista", "mejores ssd externos podcast audio multipista"],
  ["mejores-ssd-externos-para-servidores-mini-pc", "Mejores SSD Externos 24/7 para Mini PC, Raspberry Pi y Homelab", "mejores ssd externos mini pc homelab"],
  ["mejores-ssd-externos-para-raspberry-pi-5", "Mejores SSD Externos USB 3.0 para Arrancar Raspberry Pi 5 sin microSD", "mejores ssd externos raspberry pi 5"],
  ["mejores-ssd-externos-para-estudiantes-ingenieria", "Mejores SSD Externos para Estudiantes de Ingeniería y CAD", "mejores ssd externos estudiantes ingenieria"],
  ["mejores-ssd-externos-para-abogados-contadores", "Mejores SSD Externos Cifrados para Despachos, Contadores y Abogados", "mejores ssd externos cifrados despachos"],
  ["mejores-ssd-externos-para-medicos-imagenes-dicom", "Mejores SSD Externos Seguros para Imágenes Clínicas y Consultorios", "mejores ssd externos consultorios imagenes"],
  ["mejores-ssd-externos-para-camaras-seguridad-nvr", "Mejores SSD Externos Resistentes a Escritura Continua para NVR", "mejores ssd externos grabacion continua"],
  ["mejores-ssd-externos-usb-c-doble-cable-incluido", "Mejores SSD Externos que Incluyen Cable USB-C y USB-A en Caja", "mejores ssd externos cable usb c y usb a"],
  ["mejores-ssd-externos-bajo-consumo-bateria-portatil", "Mejores SSD Externos de Bajo Consumo para No Drenar Batería de Laptop", "mejores ssd externos bajo consumo bateria"],
  ["mejores-ssd-externos-temperatura-fria-sin-throttling", "Mejores SSD Externos que Menos se Calientan en Copias Largas", "mejores ssd externos sin sobrecalentamiento"],
  ["mejores-ssd-externos-1tb-vs-2tb-coste-por-gb", "SSD Externos de 1 TB vs 2 TB: Análisis de Coste por Gigabyte", "ssd externo 1tb vs 2tb coste"],
  ["mejores-ssd-externos-2tb-vs-4tb-cuando-saltar", "SSD Externos de 2 TB vs 4 TB: Cuándo Merece la Pena Dar el Salto", "ssd externo 2tb vs 4tb comparativa"],
  ["mejores-ssd-externos-4tb-vs-hdd-8tb-inversion", "SSD Externo de 4 TB vs HDD de 8 TB: ¿Dónde Invertir tu Presupuesto?", "ssd externo 4tb vs hdd 8tb"],
  ["mejores-ssd-externos-silicon-power-verdict", "SSD Externos Silicon Power (PC60, Bolt B75 Pro, PX10): Análisis", "ssd externos silicon power analisis"],
  ["mejores-ssd-externos-teamgroup-t-force-m200", "SSD Externos TeamGroup (PD1000, PD20, T-Force M200): Análisis", "ssd externos teamgroup analisis"],
];
for (const [s, t, k] of SSD_CAP_USES) addItem("ssd-externos", "transactional", s, t, k);

// SSD Informational topics (110 distinct deep technical guides)
const SSD_INFO_TOPICS = [
  ["que-es-la-cache-slc-en-un-ssd-externo", "Qué es la Caché SLC en un SSD Externo y Por Qué Baja la Velocidad", "cache slc ssd externo velocidad"],
  ["memoria-nand-tlc-vs-qlc-en-ssd-externos", "Memoria NAND TLC vs QLC en SSD Externos: Diferencias Reales en Uso", "nand tlc vs qlc ssd externos"],
  ["que-es-el-thermal-throttling-en-ssd-externos", "Thermal Throttling en SSD Externos: Causas y Cómo Evitar Caídas", "thermal throttling ssd externo"],
  ["que-significa-tbw-en-un-ssd-externo", "Qué Significa TBW en un SSD Externo y Cuántos Años Dura Realmente", "que es tbw ssd externo vida util"],
  ["cuanto-dura-un-ssd-externo-sin-conectar-retencion-datos", "Cuánto Tiempo Conserva Datos un SSD Externo Desconectado (Sin Corriente)", "cuanto dura ssd externo sin conectar retencion datos"],
  ["como-funciona-el-comando-trim-en-ssd-externos", "Comando TRIM en SSD Externos USB-C: Qué Es y Cómo Activarlo en Windows/Mac", "comando trim ssd externo usb"],
  ["que-es-uasp-en-discos-ssd-externos-usb", "Protocolo UASP en SSD Externos: Cómo Comprobar si Está Activo", "protocolo uasp ssd externo"],
  ["por-que-mi-ssd-20gbps-va-a-10gbps-en-mac", "Por Qué un SSD USB 3.2 Gen 2x2 (20 Gbps) Solo Va a 10 Gbps en Mac", "ssd 20gbps va a 10gbps en mac"],
  ["diferencia-real-usb-3-2-gen-1-gen-2-gen-2x2", "Diferencia Real entre USB 3.2 Gen 1, Gen 2 y Gen 2x2 en SSD Externos", "diferencia usb 3.2 gen 1 gen 2 gen 2x2"],
  ["usb4-vs-thunderbolt-4-en-ssd-externos", "USB4 vs Thunderbolt 4 en SSD Externos: Velocidad, Coste y Compatibilidad", "usb4 vs thunderbolt 4 ssd externo"],
  ["necesita-dram-un-ssd-externo-portatil", "¿Importa Tener DRAM en un SSD Externo Portátil o Basta con HMB?", "dram vs dramless ssd externo"],
  ["velocidad-secuencial-vs-aleatoria-4k-ssd-externo", "Velocidad Secuencial vs Lectura Aleatoria 4K: Qué Importa en un SSD", "velocidad secuencial vs aleatoria 4k ssd"],
  ["como-medir-velocidad-real-ssd-externo-crystaldiskmark", "Cómo Medir la Velocidad Real de tu SSD Externo con CrystalDiskMark y Blackmagic", "medir velocidad real ssd externo"],
  ["por-que-un-ssd-externo-se-vuelve-lento-cuando-esta-lleno", "Por Qué un SSD Externo Pierde Velocidad al Superar el 80% de Capacidad", "ssd externo lento cuando esta lleno"],
  ["que-significan-certificaciones-ip55-ip65-ip68-en-ssd", "Certificaciones IP55, IP65, IP67 e IP68 en SSD Externos Explicadas", "certificacion ip65 ip68 ssd externo"],
  ["norma-militar-mil-std-810g-en-discos-externos", "Qué Garantiza Realmente la Norma MIL-STD-810G en un SSD Portátil", "mil std 810g disco ssd externo"],
  ["se-debe-desfragmentar-un-ssd-externo", "¿Se Debe Desfragmentar un SSD Externo? Riesgos y Alternativa Correcta", "desfragmentar ssd externo"],
  ["como-actualizar-firmware-de-un-ssd-externo", "Cómo Actualizar el Firmware de SSD Samsung, SanDisk, Crucial y WD sin Perder Datos", "actualizar firmware ssd externo"],
  ["como-comprobar-salud-smart-de-un-ssd-externo", "Cómo Revisar la Salud S.M.A.R.T. y Desgaste de un SSD Externo", "salud smart ssd externo"],
  ["cuanta-temperatura-es-normal-en-un-ssd-externo", "Temperatura Normal en un SSD Externo: Cuándo Preocuparse y Cómo Enfriarlo", "temperatura normal ssd externo"],
  ["ssd-externo-de-fabrica-vs-ssd-m2-con-carcasa", "SSD Externo de Fábrica vs Montar un SSD NVMe M.2 en Carcasa: Comparativa", "ssd externo de fabrica vs carcasa nvme"],
  ["puente-usb-a-nvme-controladores-rtl9210b-asm2362-asm2464", "Controladores Puente USB-NVMe: RTL9210B, JMS583, ASM2362 y ASM2464PD", "controladores puente usb nvme rtl9210b asm2464"],
  ["consumo-electrico-de-un-ssd-externo-en-portatil", "Consumo Eléctrico de un SSD Externo: Vatios Reales e Impacto en Batería", "consumo electrico ssd externo bateria"],
  ["como-usar-un-ssd-externo-como-disco-de-arranque-windows", "Cómo Instalar y Arrancar Windows desde un SSD Externo USB-C", "arrancar windows desde ssd externo"],
  ["como-instalar-linux-portable-en-un-ssd-externo", "Cómo Instalar Linux Completo y Persistente en un SSD Externo", "instalar linux en ssd externo"],
  ["como-ejecutar-programas-portables-desde-ssd-externo", "Cómo Ejecutar Aplicaciones y Juegos Portables Directamente desde un SSD Externo", "ejecutar programas desde ssd externo"],
  ["ssd-externo-para-archivo-frio-es-buena-idea", "¿Sirve un SSD Externo para Archivo Frío a 5 o 10 Años? La Verdad Técnica", "ssd externo archivo frio largo plazo"],
  ["como-hacer-borrado-seguro-secure-erase-ssd-externo", "Cómo Hacer un Borrado Seguro (Secure Erase) en un SSD Externo Antes de Venderlo", "borrado seguro secure erase ssd externo"],
  ["diferencia-entre-ssd-externo-sata-y-nvme", "SSD Externo SATA (500 MB/s) vs NVMe (1.000–3.800 MB/s): Cómo Distinguirlos", "ssd externo sata vs nvme diferencias"],
  ["que-pasa-si-desconectas-un-ssd-externo-mientras-copia", "Qué Ocurre si Desconectas un SSD Externo en Plena Transferencia", "desconectar ssd externo mientras copia"],
  ["por-que-los-ssd-externos-de-16tb-baratos-son-estafa", "Cómo Detectar SSD Externos Falsos de 8 TB o 16 TB Baratos con H2testw", "detectar ssd externo falso h2testw"],
  ["como-verificar-capacidad-real-ssd-externo-nuevo", "Cómo Probar un SSD Externo Recién Comprado para Verificar Capacidad y Velocidad", "probar ssd externo recien comprado"],
  ["over-provisioning-en-ssd-externos-como-funciona", "Qué es el Over-Provisioning en un SSD Externo y Por Qué Protege su Rendimiento", "over provisioning ssd externo"],
  ["wear-leveling-en-ssd-externos-explicado", "Wear Leveling en SSD Externos: Cómo Reparte el Desgaste de Celdas Flash", "wear leveling ssd externo"],
  ["que-es-el-garbage-collection-en-un-ssd-externo", "Garbage Collection en SSD Externos: Cómo Limpia Bloques en Segundo Plano", "garbage collection ssd externo"],
  ["como-evitar-que-un-ssd-externo-se-duerma-windows-mac", "Cómo Evitar la Suspensión Automática de un SSD Externo en Windows y Mac", "evitar suspension ssd externo usb"],
  ["cables-usb-c-que-frenan-tu-ssd-externo-a-40mbs", "Por Qué un Cable USB-C de Carga Frena tu SSD Externo a 40 MB/s", "cable usb c frena velocidad ssd externo"],
  ["ssd-externo-en-hub-usb-c-perdida-velocidad", "Conectar un SSD Externo a un Hub USB-C: Cuánta Velocidad Pierdes y Riesgos", "ssd externo en hub usb c velocidad"],
  ["puede-un-aeropuerto-rayos-x-danar-un-ssd-externo", "¿Pueden los Rayos X de Aeropuertos o Imanes Dañar un SSD Externo?", "rayos x aeropuerto imanes ssd externo"],
  ["como-recuperar-datos-de-un-ssd-externo-con-trim", "Por Qué Recuperar Archivos Borrados en un SSD con TRIM es Más Difícil que en HDD", "recuperar archivos borrados ssd con trim"],
];
for (const [s, t, k] of SSD_INFO_TOPICS) addItem("ssd-externos", "informational", s, t, k);

// Add specific SSD deep technical scenarios to reach exact 110 informational in ssd-externos
const SSD_SCENARIOS = [
  ["transferencia-archivos-pequenos-en-ssd-externo", "Por Qué Copiar Miles de Archivos Pequeños Es Más Lento en un SSD Externo", "copiar archivos pequenos lento ssd externo"],
  ["diferencia-giga-decimal-vs-gibibyte-en-ssd", "Por Qué un SSD Externo de 2 TB Solo Muestra 1,81 TB en Windows y Mac", "por que ssd 2tb muestra 1.81 tb"],
  ["cifrado-hardware-samsung-magician-en-t7-t9", "Cómo Configurar Contraseña y Cifrado AES-256 en Samsung T7 y T9 con Magician", "cifrado samsung magician t7 t9"],
  ["configurar-cifrado-sandisk-privateaccess-security", "Cómo Activar SanDisk Security y Contraseña en SanDisk Extreme SSD", "activar sandisk security ssd externo"],
  ["como-clonar-disco-interno-a-ssd-externo", "Cómo Clonar el Disco Interno de tu Portátil a un SSD Externo Paso a Paso", "clonar disco interno a ssd externo"],
  ["cuanto-espacio-libre-dejar-en-un-ssd-externo", "Cuánto Espacio Libre Debes Dejar en un SSD Externo para No Degradarlo", "cuanto espacio libre dejar ssd externo"],
  ["ssd-externo-como-cache-scratch-disk-photoshop", "Cómo Usar un SSD Externo como Scratch Disk en Photoshop y Premiere", "ssd externo scratch disk photoshop premiere"],
  ["ssd-externo-para-guardar-juegos-steam-epic", "Cómo Crear una Biblioteca de Juegos de Steam y Epic Games en un SSD Externo", "biblioteca juegos steam ssd externo"],
  ["como-conectar-ssd-externo-a-ipad-pro-archivos", "Cómo Conectar y Transferir Archivos con un SSD Externo en iPad Pro USB-C", "conectar ssd externo ipad pro"],
  ["ssd-externo-en-puerto-thunderbolt-3-velocidad", "Qué Velocidad Obtienes al Conectar un SSD USB-C en un Puerto Thunderbolt 3", "ssd usb c en puerto thunderbolt 3"],
  ["velocidad-real-de-copia-en-ssd-qlc-tras-cache", "Velocidad Real de Escritura en SSD Externos QLC Cuando Se Agota la Caché", "velocidad ssd qlc agotada cache"],
  ["que-es-pcie-tunneling-en-ssd-usb4", "Qué es el Túnel PCIe en SSD Externos USB4 y Por Qué Supera a USB 3.2", "tunel pcie ssd externo usb4"],
  ["diferencia-entre-ssd-externo-y-pendrive-usb-3-2", "SSD Externo vs Pendrive USB 3.2: Diferencias de Controlador, Calor y Durabilidad", "ssd externo vs pendrive usb 3.2"],
  ["como-elegir-tamano-unidad-asignacion-ssd-externo", "Qué Tamaño de Unidad de Asignación Elegir al Formatear un SSD Externo en exFAT", "tamano unidad asignacion exfat ssd externo"],
  ["alineacion-4k-de-particiones-en-ssd-externo", "Alineación 4K de Particiones en SSD Externos: Cómo Revisarla y Optimizarla", "alineacion 4k particiones ssd externo"],
  ["es-seguro-dejar-un-ssd-externo-conectado-siempre", "¿Es Malo Dejar un SSD Externo Conectado Todo el Día al PC o Mac?", "dejar ssd externo conectado todo el dia"],
  ["como-usar-dos-ssd-externos-en-raid-0-software", "Cómo Montar Dos SSD Externos en RAID 0 para Máxima Velocidad (y sus Riesgos)", "dos ssd externos en raid 0"],
  ["ssd-externo-para-respaldo-movil-fotos-google", "Cómo Pasar Todas tus Fotos de Google Photos y Móvil a un SSD Externo", "pasar fotos movil google photos a ssd externo"],
  ["como-proteger-puerto-usb-c-de-un-ssd-externo", "Cómo Cuidar el Conector USB-C de tu SSD Externo para Evitar Holguras", "cuidar conector usb c ssd externo"],
  ["ssd-externo-vs-nube-coste-5-anos", "SSD Externo de 4 TB vs Almacenamiento en la Nube: Coste Real a 5 Años", "ssd externo vs nube coste 5 anos"],
  ["como-saber-si-tu-pc-tiene-puerto-usb-20gbps", "Cómo Saber si tu Ordenador Tiene Puerto USB 3.2 Gen 2x2 (20 Gbps) o USB4", "saber si mi pc tiene usb 20gbps usb4"],
  ["como-habilitar-cache-escritura-ssd-externo-windows", "Política de Rendimiento vs Extracción Rápida en SSD Externos en Windows 11", "politica rendimiento extraccion rapida ssd windows"],
  ["ssd-externo-para-editar-en-capcut-pc", "Cómo Configurar un SSD Externo para Proyectos y Proxies de CapCut en PC/Mac", "ssd externo proyectos capcut"],
  ["ssd-externo-para-blender-texturas-renders", "Cómo Acelerar Cachés, Texturas y Renders de Blender con un SSD Externo", "ssd externo blender texturas renders"],
  ["ssd-externo-para-lightroom-catalogo-y-raw", "Catálogo de Lightroom en SSD Interno vs Fotos RAW en SSD Externo: Flujo Óptimo", "catalogo lightroom ssd externo flujo"],
  ["ssd-externo-para-unreal-engine-y-unity", "Compilación y Proyectos de Unreal Engine 5 / Unity desde SSD Externo USB4", "ssd externo unreal engine unity"],
  ["como-etiquetar-y-catalogar-varios-ssd-externos", "Sistema Profesional para Etiquetar, Catalogar e Indexar Varios SSD Externos", "catalogar indexar varios ssd externos"],
  ["que-son-los-iops-en-un-ssd-externo", "Qué Son los IOPS en un SSD Externo y Cuándo Importan Más que los MB/s", "que son iops ssd externo"],
  ["diferencia-entre-velocidad-lectura-y-escritura-ssd", "Lectura vs Escritura en SSD Externos: Por Qué la Escritura Siempre Es Menor", "lectura vs escritura ssd externo"],
  ["ssd-externo-en-usb-2-0-funciona-y-velocidad", "¿Funciona un SSD Externo USB-C en un Puerto Antiguo USB 2.0? Velocidad Real", "ssd externo en puerto usb 2.0"],
  ["como-comprobar-si-un-ssd-externo-usa-tlc-o-qlc", "Cómo Averiguar si un SSD Externo Usa Memoria TLC o QLC Antes de Comprarlo", "saber si ssd externo es tlc o qlc"],
  ["garantia-de-ssd-externos-que-cubre-y-que-no", "Garantía de SSD Externos: Qué Cubre (y Por Qué Nunca Incluye tus Datos)", "garantia ssd externos que cubre"],
  ["ssd-externo-para-grabar-video-camara-mirrorless", "Requisitos de Bitrate de un SSD Externo para Grabación Directa en Cámaras", "requisitos ssd externo grabacion camara"],
  ["por-que-un-ssd-externo-se-desconecta-al-escribir-mucho", "Por Qué un SSD Externo Se Desconecta Solo Durante Copias Pesadas (Energía/Calor)", "ssd externo se desconecta copias pesadas"],
  ["como-limpiar-y-mantener-un-ssd-externo-rugerizado", "Cómo Limpiar y Conservar la Goma y Sellado IP65 de un SSD Externo Rugerizado", "limpiar conservar ssd externo ip65"],
  ["ssd-externo-en-coches-tesla-centinela", "Cómo Configurar un SSD Externo para Modo Centinela y Dashcam en Tesla", "ssd externo tesla modo centinela"],
  ["ssd-externo-para-reproductores-multimedia-4k", "Cómo Usar un SSD Externo con Apple TV, Nvidia Shield y Reproductores 4K HDR", "ssd externo nvidia shield reproductor 4k"],
  ["ssd-externo-con-lector-tarjetas-integrado-pros-contras", "SSD Externos con Hub o Lector SD Integrado: Ventajas y Cuellos de Botella", "ssd externo lector sd integrado"],
  ["como-testear-estabilidad-termica-ssd-externo", "Cómo Hacer un Test de Estrés Térmico de 100 GB a tu SSD Externo Nuevo", "test estres termico ssd externo"],
  ["diferencia-entre-ssd-portatil-nvme-y-ssd-externo-sata-2-5", "SSD Portátil NVMe vs SSD 2,5\" en Carcasa SATA: Velocidad, Tamaño y Coste", "ssd portatil nvme vs ssd sata carcasa"],
  ["que-hacer-antes-de-devolver-o-vender-un-ssd-externo", "Checklist de Privacidad y Borrado Antes de Devolver o Vender un SSD Externo", "checklist borrar ssd externo antes vender"],
  ["ssd-externo-y-magnetismo-mitos-realidad", "Imanes y SSD Externos MagSafe: Por Qué No Borran Datos (a Diferencia del HDD)", "imanes ssd externo magsafe mitos"],
  ["velocidad-real-ssd-externo-en-usb-a-vs-usb-c", "Puerto USB-A 10 Gbps vs USB-C 10 Gbps: ¿Cambia la Velocidad del SSD Externo?", "usb a vs usb c velocidad ssd externo"],
  ["que-es-el-controlador-phison-silicon-motion-en-ssd", "Controladores Phison, Silicon Motion y Samsung Pablo en SSD Externos", "controladores phison silicon motion ssd externo"],
  ["como-particionar-un-ssd-externo-mac-y-windows", "Cómo Particionar un SSD Externo con una Partición APFS y Otra NTFS", "particionar ssd externo apfs y ntfs"],
  ["ssd-externo-para-archivos-cifrados-veracrypt-rendimiento", "Rendimiento de VeraCrypt sobre SSD Externos NVMe: Impacto Real en MB/s", "rendimiento veracrypt ssd externo"],
  ["como-sincronizar-carpetas-automaticamente-con-ssd-externo", "Cómo Sincronizar Carpetas Automáticamente al Conectar tu SSD Externo", "sincronizar carpetas automatico ssd externo"],
  ["ssd-externo-para-fotografia-de-boda-flujo-doble-copia", "Flujo de Doble Copia Rápida con SSD Externos para Fotógrafos de Eventos", "flujo doble copia ssd externo eventos"],
  ["por-que-los-ssd-de-4tb-calientan-mas-que-1tb", "Por Qué los SSD Externos de 4 TB Suelen Consumir Más Energía que los de 1 TB", "ssd externo 4tb consumo temperatura"],
  ["como-interpretar-valores-crystaldiskinfo-en-ssd-externo", "Guía para Leer CrystalDiskInfo en un SSD Externo (TBW, Temperatura y Errores)", "leer crystaldiskinfo ssd externo"],
  ["ssd-externo-para-mac-vs-ampliar-almacenamiento-apple", "SSD Externo USB4 vs Pagar Ampliación Interna de Apple: Ahorro Real", "ssd externo usb4 vs almacenamiento interno apple"],
  ["como-usar-un-ssd-externo-con-varios-ordenadores-en-oficina", "Buenas Prácticas para Compartir un SSD Externo entre Varios Equipos sin Corrupción", "compartir ssd externo varios equipos"],
  ["que-pasa-si-se-moja-un-ssd-externo-ip65", "Qué Hacer si Se Moja tu SSD Externo (Con o Sin Protección IP65/IP68)", "que hacer si se moja ssd externo"],
  ["ssd-externo-para-edicion-multicamara-4k-requisitos", "Requisitos de Ancho de Banda en SSD Externo para Edición Multicámara 4K", "requisitos ssd externo edicion multicamara 4k"],
  ["como-reducir-desgaste-escrituras-en-ssd-externo", "Cómo Reducir Escrituras Innecesarias y Alargar la Vida Útil de tu SSD Externo", "reducir desgaste escrituras ssd externo"],
  ["diferencia-entre-ssd-externo-industrial-y-consumo", "SSD Externos de Grado Consumo vs Profesional/Cinema: Qué Cambia Dentro", "ssd externo consumo vs profesional"],
  ["que-es-el-soporte-nvme-over-usb4", "Cómo Funciona NVMe sobre USB4 y Qué Diferencia Hay con Thunderbolt 3/4", "como funciona nvme sobre usb4"],
  ["como-comprobar-si-tu-cable-usb-c-tiene-chip-emarker", "Qué es el Chip E-Marker en Cables USB-C para SSD Externos de Alta Velocidad", "chip e marker cable usb c ssd externo"],
  ["errores-al-comprar-un-ssd-externo-por-velocidad-anunciada", "5 Errores al Comprar un SSD Externo Fijándote Solo en los MB/s de la Caja", "errores comprar ssd externo velocidad caja"],
  ["como-usar-un-ssd-externo-en-android-tv-sin-errores", "Cómo Formatear y Usar un SSD Externo en Android TV y Google TV", "usar ssd externo android tv google tv"],
  ["ssd-externo-para-almacenar-maquetas-audio-daw", "Cómo Optimizar Latencia y Carga de Samples en SSD Externo para Logic y Ableton", "ssd externo samples logic ableton"],
  ["por-que-windows-copia-rapido-al-inicio-y-luego-baja-ssd", "Por Qué Windows Copia a 1 GB/s los Primeros Segundos y Luego Cae en SSD Externo", "windows copia rapido inicio luego baja ssd"],
  ["como-activar-cifrado-bitlocker-to-go-en-ssd-externo", "Cómo Proteger un SSD Externo con BitLocker To Go Paso a Paso", "bitlocker to go ssd externo"],
  ["como-usar-ssd-externo-para-exportar-catalogos-fotos", "Cómo Mover una Biblioteca Pesada de Fotos de Apple a un SSD Externo", "mover biblioteca fotos apple a ssd externo"],
  ["diferencia-entre-ssd-externo-portatil-y-pendrive-alta-gama", "Cuándo Comprar un Pendrive SSD de 1 TB y Cuándo un SSD Externo con Cable", "pendrive ssd 1tb vs ssd externo cable"],
  ["como-elegir-ssd-externo-segun-puerto-de-tu-laptop", "Guía Rápida: Qué SSD Externo Comprar Según el Puerto Exacto de tu Portátil", "elegir ssd externo segun puerto laptop"],
  ["que-significa-escritura-sostenida-en-analisis-ssd", "Qué Significa Velocidad de Escritura Sostenida y Cómo Medirla en Casa", "que significa escritura sostenida ssd"],
  ["ssd-externo-para-backup-incremental-ventajas", "Ventajas de Hacer Backups Incrementales Diarios en un SSD Externo USB-C", "backups incrementales diarios ssd externo"],
  ["como-saber-si-un-ssd-externo-es-compatible-con-mac-m4", "Compatibilidad de SSD Externos 10 Gbps, 20 Gbps y 40 Gbps con Mac M4", "ssd externo compatible mac m4"],
  ["por-que-un-ssd-externo-aparece-en-solo-lectura-mac", "Por Qué un SSD Externo Nuevo Solo Permite Leer en Mac y Cómo Solucionarlo", "ssd externo solo lectura en mac"],
];
for (const [s, t, k] of SSD_SCENARIOS) addItem("ssd-externos", "informational", s, t, k);

// 2. HDD EXTERNOS (target: 130 trans, 100 info)
const HDD_MODELS = [
  { id: "wd-elements-portable", name: "WD Elements Portable", cap: "1 TB a 5 TB", type: "2,5\" portátil" },
  { id: "wd-my-passport", name: "WD My Passport", cap: "1 TB a 6 TB", type: "2,5\" AES-256" },
  { id: "wd-my-passport-ultra", name: "WD My Passport Ultra", cap: "2 TB a 6 TB", type: "2,5\" USB-C metálico" },
  { id: "wd-elements-desktop", name: "WD Elements Desktop", cap: "6 TB a 24 TB", type: "3,5\" sobremesa" },
  { id: "wd-my-book", name: "WD My Book", cap: "6 TB a 24 TB", type: "3,5\" AES-256" },
  { id: "wd-my-book-duo", name: "WD My Book Duo", cap: "16 TB a 44 TB", type: "3,5\" Dual RAID" },
  { id: "seagate-expansion-portable", name: "Seagate Expansion Portable", cap: "1 TB a 5 TB", type: "2,5\" portátil" },
  { id: "seagate-one-touch", name: "Seagate One Touch HDD", cap: "1 TB a 5 TB", type: "2,5\" aluminio + contraseña" },
  { id: "seagate-ultra-touch", name: "Seagate Ultra Touch", cap: "2 TB a 5 TB", type: "2,5\" USB-C + cifrado" },
  { id: "seagate-expansion-desktop", name: "Seagate Expansion Desktop", cap: "6 TB a 24 TB", type: "3,5\" sobremesa" },
  { id: "seagate-one-touch-hub", name: "Seagate One Touch Hub", cap: "6 TB a 20 TB", type: "3,5\" con puertos USB frontales" },
  { id: "toshiba-canvio-advance", name: "Toshiba Canvio Advance", cap: "1 TB a 4 TB", type: "2,5\" portátil + backup" },
  { id: "toshiba-canvio-flex", name: "Toshiba Canvio Flex", cap: "1 TB a 4 TB", type: "2,5\" exFAT USB-C/A" },
  { id: "toshiba-canvio-ready", name: "Toshiba Canvio Ready", cap: "1 TB a 4 TB", type: "2,5\" básico económico" },
  { id: "toshiba-canvio-gaming", name: "Toshiba Canvio Gaming", cap: "1 TB a 4 TB", type: "2,5\" firmware always-on" },
  { id: "lacie-rugged-usb-c", name: "LaCie Rugged USB-C", cap: "1 TB a 5 TB", type: "2,5\" antigolpes naranja" },
  { id: "lacie-d2-professional", name: "LaCie d2 Professional", cap: "4 TB a 24 TB", type: "3,5\" IronWolf Pro 7200 RPM" },
  { id: "lacie-mobile-drive", name: "LaCie Mobile Drive USB-C", cap: "1 TB a 5 TB", type: "2,5\" aluminio Mac/PC" },
  { id: "adata-hd710-pro", name: "ADATA HD710 Pro", cap: "1 TB a 5 TB", type: "2,5\" IP68 impermeable" },
  { id: "adata-hd770g", name: "ADATA HD770G", cap: "1 TB a 2 TB", type: "2,5\" IP68 RGB" },
  { id: "transcend-storejet-25m3", name: "Transcend StoreJet 25M3", cap: "1 TB a 4 TB", type: "2,5\" triple protección militar" },
  { id: "silicon-power-armor-a60", name: "Silicon Power Armor A60", cap: "1 TB a 5 TB", type: "2,5\" IPX4 antigolpes" },
  { id: "union-sine-hd2510", name: "UnionSine Ultra Slim HDD", cap: "500 GB a 2 TB", type: "2,5\" económico" },
  { id: "g-drive-armoratd", name: "SanDisk Professional G-DRIVE ArmorATD", cap: "1 TB a 6 TB", type: "2,5\" IP54 aluminio pro" },
  { id: "g-drive-desktop", name: "SanDisk Professional G-DRIVE Desktop", cap: "6 TB a 24 TB", type: "3,5\" Ultrastar 7200 RPM CMR" },
];
for (const h of HDD_MODELS) {
  addItem(
    "hdd-externos",
    "transactional",
    `${h.id}-analisis-opiniones`,
    `${h.name} (${h.cap}): Análisis Técnico, Velocidad Real y Opiniones`,
    `${h.name.toLowerCase()} analisis opiniones`,
    { meta: { model: h.name, cap: h.cap, formFactor: h.type } }
  );
}
const HDD_PAIRS = [
  [0, 1], [0, 6], [1, 2], [1, 7], [2, 8], [3, 4], [3, 9], [4, 9], [4, 10], [5, 16],
  [6, 7], [6, 11], [6, 13], [7, 8], [7, 11], [0, 11], [0, 12], [1, 12], [2, 12], [11, 12],
  [11, 13], [12, 17], [15, 18], [15, 20], [15, 23], [16, 24], [16, 4], [18, 20], [18, 21], [20, 21],
  [23, 17], [24, 3], [9, 10], [10, 4], [14, 0], [14, 6], [22, 0], [22, 13], [1, 15], [7, 15],
];
for (const [a, b] of HDD_PAIRS) {
  const A = HDD_MODELS[a];
  const B = HDD_MODELS[b];
  addItem(
    "hdd-externos",
    "transactional",
    `${A.id}-vs-${B.id}`,
    `${A.name} vs ${B.name}: Comparativa Real de Capacidad, Ruido y Fiabilidad`,
    `${A.name.toLowerCase()} vs ${B.name.toLowerCase()}`,
    { meta: { modelA: A.name, modelB: B.name } }
  );
}
const HDD_CAP_LISTS = [
  ["mejores-discos-duros-externos-1tb-baratos", "Mejores Discos Duros Externos de 1 TB Económicos y Fiables", "mejores discos duros externos 1tb baratos"],
  ["mejores-discos-duros-externos-3tb-y-4tb", "Mejores Discos Duros Externos de 4 TB Portátiles (2,5 Pulgadas)", "mejores discos duros externos 4tb portatiles"],
  ["mejores-discos-duros-externos-5tb-portatiles", "Mejores Discos Duros Externos de 5 TB sin Enchufe: Comparativa", "mejores discos duros externos 5tb portatiles"],
  ["mejores-discos-duros-externos-6tb-portatiles-y-sobremesa", "Mejores Discos Duros Externos de 6 TB (Portátiles 2,5\" vs Sobremesa 3,5\")", "mejores discos duros externos 6tb"],
  ["mejores-discos-duros-externos-8tb-cmr", "Mejores Discos Duros Externos de 8 TB de Sobremesa con Grabación CMR", "mejores discos duros externos 8tb cmr"],
  ["mejores-discos-duros-externos-10tb-y-12tb", "Mejores Discos Duros Externos de 10 TB y 12 TB para Archivo Masivo", "mejores discos duros externos 10tb 12tb"],
  ["mejores-discos-duros-externos-14tb-y-16tb", "Mejores Discos Duros Externos de 14 TB y 16 TB (Relación €/TB)", "mejores discos duros externos 14tb 16tb"],
  ["mejores-discos-duros-externos-18tb-y-20tb", "Mejores Discos Duros Externos de 18 TB y 20 TB de Alto Rendimiento", "mejores discos duros externos 18tb 20tb"],
  ["mejores-discos-duros-externos-22tb-y-24tb", "Mejores Discos Duros Externos de 22 TB y 24 TB para Estudios y Backups", "mejores discos duros externos 22tb 24tb"],
  ["mejores-discos-duros-externos-raid-doble-bahia", "Mejores Discos Duros Externos RAID de Doble Bahía (16 TB a 44 TB)", "mejores discos duros externos raid doble bahia"],
  ["mejores-discos-duros-externos-7200-rpm", "Mejores Discos Duros Externos de 7.200 RPM (Más de 240 MB/s Reales)", "mejores discos duros externos 7200 rpm"],
  ["mejores-discos-duros-externos-antigolpes-ip68", "Mejores Discos Duros Externos Antigolpes e Impermeables IP68", "mejores discos duros externos antigolpes ip68"],
  ["mejores-discos-duros-externos-usb-c-nativo", "Mejores Discos Duros Externos HDD con Puerto USB-C Nativo (Sin Micro-B)", "mejores discos duros externos usb c nativo"],
  ["mejores-discos-duros-externos-silenciosos", "Mejores Discos Duros Externos Silenciosos para Escritorio y Salón", "mejores discos duros externos silenciosos"],
  ["mejores-discos-duros-externos-para-smart-tv-grabacion", "Mejores Discos Duros Externos para Grabar TDT y Películas en Smart TV", "mejores discos duros externos smart tv"],
  ["mejores-discos-duros-externos-para-peliculas-4k-plex", "Mejores Discos Duros Externos para Biblioteca de Películas 4K y Plex", "mejores discos duros externos peliculas 4k plex"],
  ["mejores-discos-duros-externos-para-oficina-contabilidad", "Mejores Discos Duros Externos Fiables para Pymes y Contabilidad", "mejores discos duros externos pymes oficina"],
  ["mejores-discos-duros-externos-con-hub-usb-integrado", "Mejores Discos Duros Externos de Sobremesa con Hub USB Frontal", "mejores discos duros externos hub usb"],
  ["mejores-discos-duros-externos-para-shucking", "Mejores Discos Duros Externos de 12 TB a 20 TB para Shucking en NAS", "mejores discos duros externos shucking"],
  ["mejores-discos-duros-externos-sin-fuente-alimentacion", "Mejores Discos Duros Externos Autoalimentados por USB sin Enchufe", "mejores discos duros externos sin enchufe"],
  ["mejores-discos-duros-externos-para-router-usb", "Mejores Discos Duros Externos para Conectar al Puerto USB del Router", "mejores discos duros externos puerto usb router"],
  ["mejores-discos-duros-externos-para-pc-escritorio", "Mejores Discos Duros Externos para Ampliar un PC de Sobremesa", "mejores discos duros externos pc escritorio"],
  ["mejores-discos-duros-externos-para-laptop-windows", "Mejores Discos Duros Externos Portátiles para Portátiles Windows 11", "mejores discos duros externos portatil windows 11"],
  ["mejores-discos-duros-externos-gama-wd", "Comparativa Gama HDD Externos Western Digital (Elements, Passport, My Book)", "mejores discos duros externos western digital"],
  ["mejores-discos-duros-externos-gama-seagate", "Comparativa Gama HDD Externos Seagate (Expansion, One Touch, FireCuda)", "mejores discos duros externos seagate"],
  ["mejores-discos-duros-externos-gama-toshiba", "Comparativa Gama HDD Externos Toshiba Canvio (Basics, Advance, Flex, Ready)", "mejores discos duros externos toshiba canvio"],
  ["mejores-discos-duros-externos-gama-lacie", "Comparativa Gama HDD Externos LaCie (Rugged, Mobile Drive, d2 Pro)", "mejores discos duros externos lacie"],
  ["mejores-discos-duros-externos-gama-adata", "Comparativa Gama HDD Externos ADATA (HD710 Pro, HD680, HV300)", "mejores discos duros externos adata"],
  ["mejores-discos-duros-externos-gama-transcend", "Comparativa Gama HDD Externos Transcend StoreJet (25M3, 25H3, 25C3)", "mejores discos duros externos transcend storejet"],
  ["mejores-discos-duros-externos-gama-silicon-power", "Comparativa Gama HDD Externos Silicon Power Armor (A60, A62, A85)", "mejores discos duros externos silicon power"],
  ["mejores-discos-duros-externos-menos-60-euros", "Mejores Discos Duros Externos Baratos por Menos de 60 Euros", "mejores discos duros externos menos 60 euros"],
  ["mejores-discos-duros-externos-menos-100-euros", "Mejores Discos Duros Externos de 2 TB y 4 TB por Menos de 100 Euros", "mejores discos duros externos menos 100 euros"],
  ["mejores-discos-duros-externos-archivo-fotos-familiar", "Mejores Discos Duros Externos para Guardar Fotos Familiares Durante Años", "mejores discos duros externos fotos familiares"],
  ["mejores-discos-duros-externos-para-musica-flac", "Mejores Discos Duros Externos para Colecciones de Música FLAC y Hi-Res", "mejores discos duros externos musica flac"],
  ["mejores-discos-duros-externos-para-maestros-universidad", "Mejores Discos Duros Externos Resistentes para Docentes y Estudiantes", "mejores discos duros externos docentes universidad"],
  ["mejores-discos-duros-externos-carcasa-aluminio", "Mejores Discos Duros Externos con Carcasa Metálica de Aluminio", "mejores discos duros externos carcasa aluminio"],
  ["mejores-discos-duros-externos-para-decodificadores-tv", "Mejores Discos Duros Externos para Decodificadores y Grabadores TDT", "mejores discos duros externos grabador tdt"],
  ["mejores-discos-duros-externos-con-rescate-datos-incluido", "Mejores Discos Duros Externos con Servicio de Recuperación de Datos Incluido", "discos duros externos rescate datos incluido"],
  ["mejores-discos-duros-externos-empresariales-helio", "Mejores Discos Externos de Sobremesa con Discos de Helio de Grado Enterprise", "discos duros externos helio enterprise"],
  ["mejores-discos-duros-externos-mac-y-windows-sin-formatear", "Mejores Discos Duros Externos Formateados en exFAT de Fábrica (Mac + PC)", "discos duros externos exfat fabrica mac windows"],
  ["mejores-discos-duros-externos-thunderbolt-raid-estudio", "Mejores Discos HDD Externos Thunderbolt RAID para Estudios Audiovisuales", "discos duros externos thunderbolt raid"],
  ["mejores-discos-duros-externos-de-500gb-y-750gb", "¿Merece la Pena un Disco Duro Externo de 500 GB Hoy? Comparativa y Alternativas", "mejores discos duros externos 500gb"],
  ["mejores-discos-duros-externos-con-interruptor-encendido", "Mejores Discos Duros Externos de Sobremesa con Botón de Encendido", "discos duros externos boton encendido"],
  ["mejores-discos-duros-externos-compatibles-linux", "Mejores Discos Duros Externos 100% Plug & Play en Linux", "discos duros externos compatibles linux"],
  ["mejores-discos-duros-externos-para-cctv-grabadores", "Mejores Discos Externos para Respaldar Grabaciones de Cámaras de Seguridad", "discos duros externos respaldo camaras seguridad"],
  ["mejores-discos-duros-externos-portatiles-2-5-vs-3-5", "Discos Externos de 2,5\" vs 3,5\": Comparativa de Mejores Modelos por Formato", "mejores discos externos 2.5 vs 3.5"],
  ["mejores-discos-duros-externos-para-coleccionistas-comics-ebooks", "Mejores Discos Externos para Bibliotecas Digitales de Libros, PDF y Cómics", "discos externos bibliotecas digitales pdf"],
  ["mejores-discos-duros-externos-2tb-vs-4tb-cual-conviene", "Disco Duro Externo de 2 TB vs 4 TB: Diferencia de Precio por TB y Modelos", "disco duro externo 2tb vs 4tb"],
  ["mejores-discos-duros-externos-4tb-vs-8tb-cual-conviene", "Disco Duro Externo de 4 TB Portátil vs 8 TB Sobremesa: Comparativa Real", "disco duro externo 4tb vs 8tb"],
  ["mejores-discos-duros-externos-8tb-vs-16tb-archivo", "Disco Duro Externo de 8 TB vs 16 TB: Cuál Ofrece Mejor Coste por Terabyte", "disco duro externo 8tb vs 16tb"],
  ["mejores-discos-duros-externos-con-cifrado-contrasena", "Mejores Discos Duros Externos HDD con Contraseña y Cifrado Integrado", "mejores discos duros externos con contrasena"],
  ["mejores-discos-duros-externos-fiables-segun-backblaze", "Marcas de Discos Duros Externos Más Fiables Según Estadísticas de Fallos", "marcas discos duros externos mas fiables"],
  ["mejores-discos-duros-externos-para-guardar-proyectos-video-antiguos", "Mejores Discos HDD Externos de Archivo Frío para Proyectos Audiovisuales", "discos hdd externos archivo frio video"],
  ["mejores-discos-duros-externos-doble-puerto-usb-c", "Mejores Discos Externos de Sobremesa con Carga USB-C para Portátil", "discos externos sobremesa carga usb c"],
  ["mejores-discos-duros-externos-compactos-ultradelgados", "Mejores Discos Duros Externos Ultradelgados de Menos de 12 mm", "discos duros externos ultradelgados"],
  ["mejores-discos-duros-externos-para-viajeros-frecuentes", "Mejores Discos Duros Externos con Protección Antigolpes para Viajeros", "discos duros externos antigolpes viajeros"],
  ["mejores-discos-duros-externos-seagate-firecuda-gaming", "Seagate FireCuda Gaming Hard Drive y Gaming Hub: Análisis Completo", "seagate firecuda gaming hard drive analisis"],
  ["mejores-discos-duros-externos-wd-black-d10-8tb-12tb", "WD_BLACK D10 Game Drive 8 TB y 12 TB (7200 RPM): Análisis a Fondo", "wd black d10 8tb 12tb analisis"],
  ["mejores-discos-duros-externos-g-raid-mirror-shuttle", "SanDisk Professional G-RAID Mirror: Análisis de Almacenamiento RAID 1", "sandisk professional g raid mirror analisis"],
  ["mejores-discos-duros-externos-owc-mercury-elite-pro", "OWC Mercury Elite Pro Dual: Análisis de Torre Externa HDD RAID", "owc mercury elite pro dual analisis"],
  ["mejores-discos-duros-externos-buffalo-ministation", "Buffalo MiniStation Extreme NFC y DriveStation: Análisis y Opiniones", "buffalo ministation extreme analisis"],
];
for (const [s, t, k] of HDD_CAP_LISTS) addItem("hdd-externos", "transactional", s, t, k);

// HDD Informational (100 distinct guides)
const HDD_INFO = [
  ["cmr-vs-smr-en-discos-duros-externos", "Grabación CMR vs SMR en Discos Duros Externos: Por Qué Importa Tanto", "cmr vs smr discos duros externos"],
  ["5400-rpm-vs-7200-rpm-en-discos-externos", "5.400 RPM vs 7.200 RPM en Discos Externos: Velocidad, Calor y Ruido", "5400 rpm vs 7200 rpm disco externo"],
  ["discos-externos-2-5-vs-3-5-diferencias-tecnicas", "Disco Duro Externo de 2,5\" vs 3,5\": Consumo, Fiabilidad y Velocidad", "disco duro externo 2.5 vs 3.5 diferencias"],
  ["que-es-el-shucking-de-discos-duros-externos", "Qué es el Shucking de Discos Externos (WD Elements/My Book) y Riesgos de Garantía", "que es shucking discos duros externos"],
  ["como-saber-si-un-hdd-externo-es-cmr-o-smr", "Cómo Saber si tu Disco Duro Externo Es CMR o SMR Antes de Comprarlo", "saber si disco duro externo es cmr o smr"],
  ["que-son-los-discos-duros-rellenos-de-helio", "Discos Duros Externos de Helio (12 TB a 24 TB): Ventajas y Durabilidad", "discos duros externos de helio"],
  ["cuantos-anos-dura-un-disco-duro-externo-guardado", "Cuántos Años Duran los Datos en un Disco Duro Externo Guardado sin Usar", "cuantos anos dura disco externo guardado"],
  ["cada-cuanto-encender-un-disco-duro-externo-archivado", "Cada Cuánto Conviene Conectar un Disco Duro Externo de Archivo Frío", "cada cuanto encender disco externo archivado"],
  ["como-transportar-un-disco-duro-externo-en-avion", "Cómo Transportar un Disco Duro Externo en Avión sin Dañar los Platos", "transportar disco duro externo en avion"],
  ["posicion-vertical-u-horizontal-para-disco-duro-externo", "¿Es Mejor Colocar un Disco Duro Externo en Horizontal o en Vertical?", "disco externo vertical u horizontal"],
  ["por-que-los-hdd-externos-de-4tb-y-5tb-son-mas-gruesos", "Por Qué los Discos Portátiles de 4 TB y 5 TB Tienen 21 mm de Grosor", "por que discos 4tb 5tb son mas gruesos"],
  ["que-es-la-tecnologia-ramp-load-en-hdd-portatiles", "Sensores de Caída y Aparcado de Cabezales (Ramp Load) en HDD Externos", "sensor caida aparcado cabezales hdd"],
  ["como-hacer-prueba-superficie-sectores-hdd-externo", "Cómo Analizar Sectores Defectuosos en un Disco Duro Externo Nuevo", "analizar sectores defectuosos disco externo"],
  ["que-significan-sectores-reasignados-smart-hdd", "Sectores Reasignados y Pendientes (C5/05) en S.M.A.R.T.: Cuándo Cambiar el HDD", "sectores reasignados smart disco externo"],
  ["temperatura-segura-de-trabajo-en-hdd-externo", "Temperatura Máxima Segura en un Disco Duro Externo de 2,5\" y 3,5\"", "temperatura segura disco duro externo"],
  ["como-desfragmentar-un-hdd-externo-cuando-conviene", "Cuándo Conviene Desfragmentar un Disco Duro Externo Mecánico (y Cuándo No)", "cuando desfragmentar disco duro externo hdd"],
  ["por-que-un-hdd-externo-vibra-o-zumba-en-el-escritorio", "Por Qué Vibra o Zumba tu Disco Duro Externo de Sobremesa y Cómo Atenuarlo", "disco duro externo vibra zumba escritorio"],
  ["que-son-los-ciclos-de-carga-descarga-load-cycle-hdd", "Ciclos de Aparcado (Load/Unload Cycle) y Ahorro de Energía en HDD Externos", "load cycle count disco duro externo"],
  ["conector-usb-micro-b-3-0-por-que-se-usa-en-hdd", "Por Qué Muchos Discos Duros Externos Siguen Usando Conector Micro-B 3.0", "conector micro b 3.0 disco duro externo"],
  ["por-que-no-se-puede-poner-un-hdd-portatil-en-un-puerto-usb-debil", "Falta de Corriente USB en HDD Externos de 2,5\": Síntomas y Solución", "falta corriente usb disco duro externo"],
  ["diferencia-entre-disco-externo-usb-3-0-y-3-2-gen-1", "USB 3.0 vs USB 3.1 Gen 1 vs USB 3.2 Gen 1: Por Qué Son Exactamente Lo Mismo", "usb 3.0 vs usb 3.2 gen 1 diferencias"],
  ["como-desactivar-suspension-hdd-externo-windows-11", "Cómo Desactivar el Apagado Automático de un HDD Externo en Windows 11", "desactivar suspension disco externo windows 11"],
  ["como-saber-cuantas-horas-de-uso-tiene-un-hdd-externo", "Cómo Ver las Horas de Encendido Reales de un Disco Duro Externo (Nuevo vs Reacondicionado)", "ver horas de uso disco duro externo"],
  ["discos-externos-reacondicionados-factory-recertified-valen-la-pena", "Discos Duros Externos Reacondicionados de Fábrica: Ventajas y Riesgos", "discos externos reacondicionados valen la pena"],
  ["que-disco-lleva-dentro-un-wd-elements-o-my-book", "Qué Discos Internos Llevan los WD Elements y My Book (White Label / Red / Ultrastar)", "que disco lleva dentro wd elements my book"],
  ["que-disco-lleva-dentro-un-seagate-expansion-desktop", "Qué Discos Internos Montan los Seagate Expansion Desktop (Barracuda vs Exos)", "que disco lleva dentro seagate expansion desktop"],
  ["pin-3-3v-en-discos-wd-extraidos-shucking-solucion", "El Problema del Pin de 3,3 V al Extraer un Disco WD Externo para PC o NAS", "pin 3.3v disco wd shucking solucion"],
  ["cuantas-fotos-caben-en-un-disco-externo-1tb-2tb-4tb", "Cuántas Fotos JPG y RAW Caben Realmente en 1 TB, 2 TB, 4 TB y 8 TB", "cuantas fotos caben en 1tb 2tb 4tb"],
  ["cuantas-horas-de-video-4k-caben-en-2tb-4tb-8tb", "Cuántas Horas de Vídeo 1080p y 4K Caben en Discos de 2 TB, 4 TB y 8 TB", "cuantas horas video 4k caben en 2tb 4tb"],
  ["como-conectar-un-disco-duro-externo-a-una-smart-tv", "Cómo Conectar un Disco Duro Externo a una Smart TV Samsung, LG o Sony", "conectar disco duro externo a smart tv"],
  ["tamano-maximo-disco-externo-que-acepta-una-smart-tv", "Capacidad Máxima y Formato (NTFS/exFAT/FAT32) que Aceptan las Smart TV", "capacidad maxima disco externo smart tv"],
  ["por-que-un-disco-externo-de-4tb-no-lo-lee-la-tv", "Por Qué tu Smart TV No Lee un Disco Duro Externo de 4 TB (GPT vs MBR)", "smart tv no lee disco externo 4tb gpt mbr"],
  ["como-grabar-programas-de-tv-en-un-disco-externo", "Cómo Configurar un Disco Duro Externo para Grabar TDT en tu Televisor", "grabar tv en disco duro externo"],
  ["como-conectar-un-disco-externo-al-router-como-nube", "Cómo Conectar un Disco Duro Externo al Puerto USB del Router (NAS Casero)", "conectar disco externo al router usb"],
  ["velocidad-real-de-un-hdd-externo-conectado-al-router", "Velocidad Real y Limitaciones de Usar un HDD Externo en el Router WiFi", "velocidad disco externo conectado al router"],
  ["como-usar-un-disco-externo-hdd-en-un-movil-android", "Cómo Conectar un HDD Externo a un Móvil Android (Por Qué Necesitas Hub OTG con Energía)", "conectar hdd externo a movil android"],
  ["como-formatear-un-hdd-externo-de-mas-de-2tb-en-gpt", "Por Qué los Discos de Más de 2 TB Exigen Tabla de Particiones GPT y No MBR", "discos mas de 2tb gpt vs mbr"],
  ["como-crear-varias-particiones-en-un-hdd-externo", "Cómo Dividir un Disco Duro Externo de 4 TB en Varias Particiones Útiles", "dividir disco duro externo en particiones"],
  ["como-unir-particiones-en-un-disco-duro-externo", "Cómo Unir Dos Particiones en un Disco Duro Externo sin Perder Datos", "unir particiones disco duro externo"],
  ["como-limpiar-un-disco-duro-externo-antes-de-regalarlo", "Borrado de Ceros (Zero Fill) en HDD Externo para Eliminar Datos Definitivamente", "borrado ceros zero fill disco externo"],
  ["como-elegir-la-mejor-funda-para-disco-duro-externo", "Cómo Elegir una Funda Rígida para Disco Duro Externo que Proteja de Verdad", "como elegir funda disco duro externo"],
  ["riesgos-de-los-imanes-en-un-disco-duro-externo-hdd", "¿Pueden los Imanes Comunes Borrar un Disco Duro Externo Mecánico? Ciencia Real", "imanes borran disco duro externo hdd"],
  ["que-hacer-si-se-cae-un-disco-duro-externo-al-suelo", "Qué Hacer Inmediatamente si Se Te Cae un Disco Duro Externo (Qué NO Hacer)", "que hacer si se cae disco duro externo"],
  ["cuanto-consume-un-disco-duro-externo-de-sobremesa", "Consumo Eléctrico Anual de un Disco Duro Externo de 3,5\" Encendido 24/7", "consumo electrico disco externo sobremesa"],
  ["como-cambiar-el-adaptador-de-corriente-de-un-hdd-3-5", "Cómo Reemplazar el Cargador de 12V de un Disco Externo WD o Seagate sin Quemarlo", "reemplazar adaptador 12v disco externo"],
  ["diferencia-entre-wd-elements-y-wd-my-passport-software", "WD Elements vs My Passport: Qué Cambia Realmente por Dentro y en Software", "diferencia interna wd elements y my passport"],
  ["que-es-el-tiempo-de-busqueda-seek-time-en-hdd", "Qué es el Tiempo de Búsqueda (Seek Time) y Latencia en un HDD Externo", "tiempo de busqueda seek time hdd"],
  ["como-organizar-una-biblioteca-multimedia-en-hdd-8tb", "Estructura de Carpetas Ideal para Organizar Películas, Series y Fotos en 8 TB", "organizar biblioteca multimedia disco 8tb"],
  ["hdd-externo-para-copia-de-seguridad-en-frio-guia", "Protocolo Paso a Paso para Crear un Archivo Frío Duradero en Discos HDD", "protocolo archivo frio discos hdd"],
  ["por-que-los-hdd-de-2-5-tienen-puerto-usb-soldado", "Por Qué Muchos HDD Portátiles de 2,5\" Tienen el Puerto USB Soldado a la Placa", "hdd portatil puerto usb soldado placa"],
];
for (const [s, t, k] of HDD_INFO) addItem("hdd-externos", "informational", s, t, k);

// Additional 50 distinct HDD informational topics (to reach exact 100)
const HDD_INFO_EXTRA = [
  ["como-saber-la-fecha-de-fabricacion-de-tu-hdd-externo", "Cómo Consultar la Fecha de Fabricación y Garantía Restante por Número de Serie", "consultar garantia numero serie disco externo"],
  ["hdd-externo-para-guardar-copias-de-whatsapp-y-movil", "Cómo Respaldar Copias Completas de Móvil y Fotos en un Disco Duro Externo", "respaldar movil fotos disco duro externo"],
  ["diferencia-entre-hdd-externo-y-nas-domestico", "Disco Duro Externo USB vs Servidor NAS: Cuándo Merece la Pena Dar el Salto", "disco duro externo vs servidor nas"],
  ["como-evitar-el-sobrecalentamiento-de-un-hdd-3-5-en-verano", "Cómo Refrigerar un Disco Duro Externo de Sobremesa en Verano", "refrigerar disco duro externo sobremesa"],
  ["que-es-el-buffer-o-cache-de-256mb-en-un-hdd-externo", "Qué Hace la Caché de 64 MB, 128 MB o 256 MB en un Disco Duro Externo", "cache 256mb disco duro externo"],
  ["como-probar-velocidad-real-hdd-externo-sin-trucos", "Cómo Medir la Velocidad Real de Inicio a Fin en un HDD Externo (Pista Exterior vs Interior)", "velocidad pista exterior interior hdd externo"],
  ["por-que-un-hdd-externo-copia-mas-lento-al-final-del-disco", "Por Qué un Disco Duro Mecánico Baja de 180 MB/s a 90 MB/s al Llenarse", "hdd baja velocidad al llenarse pista interior"],
  ["como-usar-dos-discos-externos-en-espejo-windows-mac", "Cómo Clonar un Disco Duro Externo en Otro Automáticamente (Copia en Espejo)", "clonar disco externo en otro espejo"],
  ["que-es-la-tasa-de-error-no-recuperable-ure-en-hdd", "Tasa de Error URE en Discos Duros de Alta Capacidad: Qué Significa para tus Backups", "tasa error ure discos duros alta capacidad"],
  ["como-identificar-ruidos-normales-vs-peligrosos-en-hdd", "Guía de Sonidos de un HDD Externo: Zumbido Normal vs Clic de la Muerte", "ruidos normales vs peligrosos hdd externo"],
  ["hdd-externo-con-usb-a-en-macbook-usb-c-adaptador", "Cómo Conectar un Disco Duro Externo USB-A a un MacBook con Solo Puertos USB-C", "conectar disco externo usb a en macbook usb c"],
  ["puedo-usar-un-cable-alargador-usb-con-un-hdd-externo", "¿Se Puede Usar un Alargador USB con un Disco Duro Externo? Límite de Longitud", "alargador usb disco duro externo limite"],
  ["que-hacer-con-un-disco-duro-externo-viejo-de-500gb", "6 Usos Prácticos para Reaprovechar un Disco Duro Externo Viejo de 500 GB o 1 TB", "reaprovechar disco duro externo viejo"],
  ["como-quitar-el-software-preinstalado-de-wd-y-seagate", "¿Conviene Borrar o Mantener el Software Preinstalado en WD, Seagate y Toshiba?", "borrar software preinstalado wd seagate"],
  ["como-ocultar-carpetas-privadas-en-un-disco-duro-externo", "Ocultar vs Cifrar Carpetas en un Disco Duro Externo: Qué Protege de Verdad", "ocultar vs cifrar carpetas disco externo"],
  ["como-cambiar-el-nombre-e-icono-de-tu-disco-externo", "Cómo Personalizar el Nombre, Etiqueta e Icono de tu Disco Externo en PC y Mac", "cambiar nombre icono disco externo"],
  ["diferencia-entre-hdd-externo-para-mac-y-para-windows", "Discos Externos 'For Mac' vs Estándar: ¿Son Diferentes por Dentro o Solo el Formato?", "disco externo for mac vs estandar diferencias"],
  ["como-saber-si-un-hdd-externo-esta-girando-o-en-reposo", "Cómo Comprobar el Estado de Reposo (Spin-Down) de un HDD Externo", "estado reposo spin down hdd externo"],
  ["hdd-externo-y-humedad-como-protegerlo-en-zonas-costeras", "Cómo Proteger Discos Duros Externos de la Humedad y Salinidad en Climas Costeros", "proteger disco externo humedad clima costero"],
  ["como-etiquetar-discos-externos-de-respaldo-anual", "Sistema de Rotación de Discos Externos para Copias Anuales de Negocios", "sistema rotacion discos externos backups"],
  ["es-seguro-usar-un-hdd-externo-sobre-una-alfombrilla-o-cama", "Por Qué Nunca Debes Apoyar un HDD Externo de Sobremesa sobre Tela o Alfombras", "apoyar disco externo sobre tela ventilacion"],
  ["como-verificar-integridad-archivos-hash-en-hdd-externo", "Cómo Verificar que tus Copias en HDD Externo No Tienen Bit Rot (Sumas SHA-256)", "verificar bit rot integridad archivos hdd"],
  ["que-es-el-bit-rot-en-discos-duros-externos", "Qué es el Bit Rot (Degradación Silenciosa de Datos) y Cómo Prevenirlo", "que es bit rot discos duros externos"],
  ["como-migrar-datos-de-un-hdd-viejo-de-1tb-a-uno-de-4tb", "Cómo Migrar Todos tus Datos de un Disco Externo Viejo a Uno Nuevo con Verificación", "migrar datos disco externo viejo a nuevo"],
  ["por-que-los-hdd-externos-de-20tb-hacen-mas-ruido-de-cabezal", "Acústica en Discos de 16 TB a 24 TB: Por Qué Suenan Distinto a los de 4 TB", "ruido cabezal discos externos 16tb 20tb"],
  ["como-usar-robocopy-para-copiar-carpetas-a-hdd-externo", "Cómo Usar Robocopy en Windows para Respaldos Rápidos y Reanudables en HDD Externo", "usar robocopy backups disco externo"],
  ["como-usar-rsync-en-mac-y-linux-con-hdd-externo", "Cómo Usar rsync en macOS y Linux para Sincronizar un Disco Duro Externo", "usar rsync sincronizar disco externo"],
  ["que-es-el-aparcado-agresivo-en-discos-wd-green-blue", "Gestión de Energía APM en Discos Externos: Impacto en Latencia y Desgaste", "gestion energia apm discos externos"],
  ["como-detectar-un-disco-duro-externo-falsificado", "Cómo Detectar Discos Duros Externos Falsificados con Pesas de Metal Dentro", "detectar disco duro externo falsificado"],
  ["cuanto-pesa-un-disco-duro-externo-de-2-5-y-3-5", "Peso y Dimensiones Reales de Discos Externos de 1 TB a 24 TB para Equipaje", "peso dimensiones discos duros externos"],
  ["como-proteger-un-hdd-externo-contra-picos-de-voltaje", "SAI/UPS y Regletas: Cómo Proteger un Disco Externo de 3,5\" Ante Cortes de Luz", "proteger disco externo cortes de luz sai"],
  ["por-que-un-disco-externo-tarda-en-abrir-carpetas-en-windows", "Por Qué tu HDD Externo Tarda 5 Segundos en Responder al Abrir una Carpeta", "disco externo tarda en responder al abrir"],
  ["como-indexar-archivos-de-discos-externos-desconectados", "Cómo Buscar Archivos en tus Discos Externos sin Tener que Conectarlos (Catálogo Offline)", "buscar archivos discos externos desconectados"],
  ["como-guardar-peliculas-y-series-en-hdd-externo-para-viajes", "Cómo Preparar un HDD Externo con Películas para Ver en Tablet, Portátil o TV de Hotel", "preparar disco externo peliculas viajes"],
  ["diferencia-entre-hdd-externo-estandar-y-enterprise-archivado", "HDD Externo Doméstico vs Empresarial (Ultrastar/Exos): Diferencias de MTBF", "hdd externo domestico vs enterprise mtbf"],
  ["como-saber-si-tu-hdd-externo-necesita-cable-en-y", "Cuándo Hace Falta un Cable USB en Y para Alimentar un Disco Duro Externo", "cuando usar cable usb en y disco externo"],
  ["se-puede-instalar-juegos-de-pc-en-un-hdd-externo", "¿Se Pueden Instalar y Jugar Juegos de PC desde un HDD Externo USB 3.0?", "instalar juegos pc en hdd externo"],
  ["como-hacer-inventario-de-discos-externos-en-casa", "Cómo Llevar un Registro Simple de Qué Hay en Cada Disco Duro Externo", "inventario discos duros externos casa"],
  ["que-significa-sector-4kn-vs-512e-en-discos-externos", "Sectores 4Kn vs 512e en Discos Externos de Gran Capacidad Explicados", "sectores 4kn vs 512e discos externos"],
  ["por-que-un-hdd-externo-de-6tb-portatil-usa-smr", "Arquitectura de los HDD Portátiles de 5 TB y 6 TB: Platos, Densidad y SMR", "arquitectura hdd portatiles 5tb 6tb smr"],
  ["como-evitar-fragmentacion-en-discos-externos-de-video", "Cómo Evitar la Fragmentación en Discos HDD Externos de Proyectos Audiovisuales", "evitar fragmentacion hdd externo video"],
  ["cuanto-tarda-en-llenarse-o-copiarse-un-hdd-de-4tb", "Tiempos Reales de Copia Completa en Discos de 1 TB, 2 TB, 4 TB, 8 TB y 16 TB", "cuanto tarda copiar 4tb 8tb disco externo"],
  ["como-comprobar-que-un-hdd-externo-no-pierde-velocidad-por-usb2", "Cómo Verificar en Windows y Mac si tu HDD Externo Negoció USB 3.0 o USB 2.0", "verificar si disco externo va en usb 3.0 o 2.0"],
  ["que-hacer-si-tu-hdd-externo-se-calienta-mas-de-50-grados", "Qué Hacer si tu Disco Duro Externo Supera los 50 °C Durante una Copia Larga", "disco duro externo supera 50 grados"],
  ["ventajas-de-tener-dos-discos-de-4tb-vs-uno-de-8tb", "Dos Discos Externos de 4 TB vs Uno de 8 TB: Seguridad, Redundancia y Coste", "dos discos 4tb vs uno de 8tb"],
  ["como-limpiar-el-polvo-de-discos-externos-de-sobremesa", "Mantenimiento Físico de Rejillas y Ventilación en Discos Externos de Sobremesa", "mantenimiento ventilacion disco externo sobremesa"],
  ["hdd-externo-en-modo-raid-1-como-funciona", "Cómo Funciona el RAID 1 en Torres Externas de 2 Bahías (WD My Book Duo / LaCie)", "como funciona raid 1 disco externo doble bahia"],
  ["que-es-la-velocidad-sostenida-en-hdd-externos-cmr", "Velocidad Sostenida Real en Discos Externos CMR: Qué Esperar en MB/s", "velocidad sostenida hdd externos cmr"],
  ["como-preparar-un-disco-externo-como-herencia-digital", "Cómo Organizar un Disco Duro Externo de Archivo Familiar a Prueba de Décadas", "organizar disco externo archivo familiar"],
  ["por-que-no-conviene-apilar-discos-externos-encendidos", "Por Qué Nunca Debes Apilar Discos Duros Externos Encendidos Uno Sobre Otro", "no apilar discos duros externos encendidos"],
];
for (const [s, t, k] of HDD_INFO_EXTRA) addItem("hdd-externos", "informational", s, t, k);

// 3. CONSOLAS Y GAMING (target: 120 trans, 115 info)
const CONSOLES = [
  { id: "ps5", name: "PS5", iface: "SuperSpeed USB 10 Gbps / M.2 PCIe 4.0", cap: "250 GB – 8 TB" },
  { id: "ps5-slim", name: "PS5 Slim", iface: "USB-C 10 Gbps frontal/trasero", cap: "250 GB – 8 TB" },
  { id: "ps5-pro", name: "PS5 Pro", iface: "USB-C 10 Gbps + M.2 Gen 4", cap: "250 GB – 8 TB" },
  { id: "ps4-pro", name: "PS4 Pro", iface: "USB 3.1 Gen 1 (5 Gbps)", cap: "250 GB – 8 TB" },
  { id: "ps4-slim", name: "PS4 Slim", iface: "USB 3.1 Gen 1 (5 Gbps)", cap: "250 GB – 8 TB" },
  { id: "xbox-series-x", name: "Xbox Series X", iface: "USB 3.2 Gen 1 + Tarjeta Expansión", cap: "128 GB – 16 TB" },
  { id: "xbox-series-s", name: "Xbox Series S", iface: "USB 3.2 Gen 1 + Tarjeta Expansión", cap: "128 GB – 16 TB" },
  { id: "xbox-one", name: "Xbox One / One X", iface: "USB 3.0 (5 Gbps)", cap: "128 GB – 16 TB" },
  { id: "nintendo-switch", name: "Nintendo Switch / OLED", iface: "microSDXC UHS-I (hasta 2 TB)", cap: "128 GB – 1,5 TB" },
  { id: "nintendo-switch-2", name: "Nintendo Switch 2", iface: "microSD Express / USB-C", cap: "256 GB – 2 TB" },
  { id: "steam-deck", name: "Steam Deck / OLED", iface: "USB-C 10 Gbps + microSD UHS-I", cap: "512 GB – 4 TB" },
  { id: "rog-ally", name: "ASUS ROG Ally / Ally X", iface: "USB-C 10 Gbps / USB4", cap: "1 TB – 4 TB" },
  { id: "legion-go", name: "Lenovo Legion Go", iface: "USB4 40 Gbps", cap: "1 TB – 4 TB" },
  { id: "pc-gaming", name: "PC Gaming", iface: "USB 3.2 Gen 2 / Gen 2x2 / USB4", cap: "1 TB – 8 TB" },
];
const CONSOLE_TRANS_ANGLES = [
  ["mejores-ssd-externos-1tb-para", "Mejores SSD Externos de 1 TB para", "mejores ssd externos 1tb para"],
  ["mejores-ssd-externos-2tb-para", "Mejores SSD Externos de 2 TB para", "mejores ssd externos 2tb para"],
  ["mejores-ssd-externos-4tb-para", "Mejores SSD Externos de 4 TB para", "mejores ssd externos 4tb para"],
  ["mejores-discos-duros-hdd-2tb-para", "Mejores Discos Duros Externos de 2 TB para", "mejores discos duros externos 2tb para"],
  ["mejores-discos-duros-hdd-4tb-para", "Mejores Discos Duros Externos de 4 TB para", "mejores discos duros externos 4tb para"],
  ["mejores-discos-duros-hdd-5tb-para", "Mejores Discos Duros Externos de 5 TB para", "mejores discos duros externos 5tb para"],
  ["mejores-discos-externos-baratos-para", "Mejores Discos Externos Baratos y Compatibles con", "mejores discos externos baratos para"],
  ["mejores-discos-externos-rapidos-para", "Mejores Discos Externos Rápidos para Reducir Cargas en", "mejores discos externos rapidos para"],
];
for (const c of CONSOLES) {
  for (const [sp, tp, kp] of CONSOLE_TRANS_ANGLES) {
    addItem("consolas", "transactional", `${sp}-${c.id}`, `${tp} ${c.name}: Comparativa Real`, `${kp} ${c.name.toLowerCase()}`, {
      meta: { console: c.name, iface: c.iface, cap: c.cap },
    });
  }
}
const CONSOLE_TRANS_EXTRA = [
  ["seagate-storage-expansion-card-vs-wd-black-c50-xbox", "Seagate Storage Expansion Card vs WD_BLACK C50 para Xbox Series X|S", "seagate expansion card vs wd black c50 xbox"],
  ["wd-black-p10-vs-seagate-game-drive-playstation", "WD_BLACK P10 vs Seagate Game Drive PS5/PS4: Comparativa Gaming", "wd black p10 vs seagate game drive ps4 ps5"],
  ["wd-black-p40-vs-samsung-t7-shield-gaming", "WD_BLACK P40 vs Samsung T7 Shield para Juegos: Velocidad Real", "wd black p40 vs samsung t7 shield gaming"],
  ["wd-black-p10-vs-d10-cual-comprar-consola", "WD_BLACK P10 (Portátil) vs WD_BLACK D10 (7200 RPM): ¿Cuál Elegir?", "wd black p10 vs wd black d10"],
  ["mejores-ssd-internos-m2-nvme-con-disipador-ps5", "Mejores SSD M.2 NVMe PCIe 4.0 con Disipador para PS5 y PS5 Pro", "mejores ssd m2 nvme con disipador ps5"],
  ["mejores-tarjetas-microsd-para-nintendo-switch-oled", "Mejores Tarjetas microSDXC de 256 GB a 1 TB para Nintendo Switch OLED", "mejores tarjetas microsd nintendo switch oled"],
  ["mejores-tarjetas-microsd-para-steam-deck", "Mejores Tarjetas microSD A2 U3 para Steam Deck y Steam Deck OLED", "mejores tarjetas microsd steam deck"],
  ["mejores-discos-externos-8tb-para-ps5-y-xbox", "Mejores Discos Externos de 8 TB para Archivar Grandes Bibliotecas PS5/Xbox", "mejores discos externos 8tb ps5 xbox"],
  ["mejores-ssd-externos-rgb-para-setup-gaming", "Mejores SSD y Discos Externos Gaming con Iluminación RGB", "mejores ssd externos rgb gaming"],
  ["mejores-discos-externos-para-call-of-duty-y-juegos-pesados", "Mejores Discos Externos para Call of Duty, GTA y Juegos de Más de 150 GB", "mejores discos externos call of duty juegos pesados"],
  ["seagate-game-drive-hub-8tb-xbox-analisis", "Seagate Game Drive Hub 8 TB para Xbox: Análisis y Opiniones", "seagate game drive hub 8tb xbox analisis"],
  ["toshiba-canvio-gaming-vs-wd-black-p10", "Toshiba Canvio Gaming vs WD_BLACK P10: Comparativa para Consolas", "toshiba canvio gaming vs wd black p10"],
  ["mejores-carcasas-nvme-para-ampliar-steam-deck-dock", "Mejores Carcasas NVMe y Docks USB-C con Ranura M.2 para Steam Deck", "docks con ranura ssd m2 steam deck"],
  ["mejores-ssd-2230-nvme-para-steam-deck-y-rog-ally", "Mejores SSD M.2 2230 de 1 TB y 2 TB para Steam Deck y ROG Ally", "mejores ssd 2230 steam deck rog ally"],
];
for (const [s, t, k] of CONSOLE_TRANS_EXTRA) addItem("consolas", "transactional", s, t, k);

// Console Informational (115 distinct guides)
const CONSOLE_INFO_BASE = [
  ["como-formatear-disco-externo-para-ps5-paso-a-paso", "Cómo Formatear un Disco Duro o SSD Externo en PS5 Paso a Paso", "formatear disco externo ps5 paso a paso"],
  ["se-pueden-jugar-juegos-de-ps5-desde-un-disco-externo", "¿Se Pueden Jugar Juegos de PS5 Directamente desde un Disco Externo USB?", "jugar juegos ps5 desde disco externo usb"],
  ["como-mover-juegos-de-ps5-a-disco-externo-rapido", "Cómo Mover Juegos de PS5 al Disco Externo y Devolverlos en Minutos", "mover juegos ps5 a disco externo"],
  ["puerto-usb-correcto-para-disco-externo-en-ps5", "Qué Puerto USB de la PS5 Usar para Conectar tu Disco o SSD Externo", "que puerto usb ps5 usar para disco externo"],
  ["requisitos-exactos-disco-externo-ps5-sony", "Requisitos Oficiales de Almacenamiento Ampliado USB en PS5 y PS5 Pro", "requisitos almacenamiento ampliado usb ps5"],
  ["ssd-externo-vs-ssd-m2-interno-en-ps5", "SSD Externo USB vs SSD M.2 Interno en PS5: Diferencias Clave Antes de Comprar", "ssd externo vs ssd m2 interno ps5"],
  ["como-pasar-juegos-de-ps4-a-ps5-con-disco-externo", "Cómo Pasar tu Biblioteca de Juegos de PS4 a PS5 Usando un Disco Externo", "pasar juegos ps4 a ps5 con disco externo"],
  ["ps5-no-reconoce-disco-duro-externo-soluciones", "Mi PS5 No Reconoce el Disco Duro Externo: 8 Soluciones Efectivas", "ps5 no reconoce disco duro externo"],
  ["error-ce-100005-6-y-ce-107857-8-disco-externo-ps5", "Cómo Solucionar Errores de Almacenamiento USB (CE-107857-8) en PS5", "error almacenamiento usb ps5 solucion"],
  ["como-reparar-almacenamiento-ampliado-ps5-tras-apagon", "Qué Hacer si la PS5 Pide Reparar el Disco Duro Externo Tras un Corte de Luz", "ps5 pide reparar disco externo apagon"],
  ["como-expulsar-disco-externo-de-ps5-sin-danarlo", "Cómo Desconectar de Forma Segura un Disco Duro Externo en PS5 y PS4", "desconectar disco externo ps5 seguro"],
  ["cuantos-discos-externos-se-pueden-conectar-a-ps5", "¿Cuántos Discos Externos Puedes Usar en una PS5 a la Vez?", "cuantos discos externos acepta ps5"],
  ["como-formatear-disco-externo-para-xbox-series-x-s", "Cómo Formatear un Disco Duro Externo en Xbox Series X y Series S", "formatear disco externo xbox series x s"],
  ["juegos-optimizados-xbox-series-en-disco-externo-usb", "Qué Juegos de Xbox Series X|S Funcionan desde USB y Cuáles Exigen Tarjeta", "juegos xbox series en disco externo usb"],
  ["tarjeta-expansion-xbox-vs-ssd-externo-usb", "Tarjeta de Expansión Xbox vs SSD Externo USB 3.2: Comparativa de Coste y Uso", "tarjeta expansion xbox vs ssd externo"],
  ["xbox-series-no-reconoce-disco-externo-solucion", "Xbox Series X|S No Detecta el Disco Duro Externo: Causas y Soluciones", "xbox series no detecta disco externo"],
  ["como-pasar-juegos-de-xbox-one-a-series-x-con-hdd", "Cómo Transferir Juegos de Xbox One a Xbox Series X|S con Disco Externo", "pasar juegos xbox one a series x disco externo"],
  ["como-usar-un-disco-externo-en-xbox-para-capturas-4k", "Cómo Configurar un Disco Externo en NTFS para Grabar Clips 4K en Xbox", "disco externo capturas 4k xbox"],
  ["como-volver-a-usar-disco-de-ps4-o-xbox-en-pc", "Cómo Formatear un Disco de PS4, PS5 o Xbox para Volver a Usarlo en PC o Mac", "volver a usar disco de ps4 xbox en pc"],
  ["por-que-windows-no-ve-mi-disco-de-ps4-o-ps5", "Por Qué Windows No Muestra un Disco Formateado en PS4/PS5 y Cómo Recuperarlo", "windows no ve disco formateado en ps4 ps5"],
  ["como-conectar-un-ssd-externo-a-steam-deck-dock", "Cómo Conectar y Montar un SSD Externo en Steam Deck (Modo Juego y Escritorio)", "conectar ssd externo steam deck"],
  ["como-instalar-windows-11-en-ssd-externo-para-steam-deck", "Cómo Instalar Windows 11 en un SSD Externo para Arrancarlo en Steam Deck", "instalar windows en ssd externo steam deck"],
  ["formato-btrfs-o-ext4-para-ssd-externo-en-steam-deck", "ext4 vs Btrfs vs exFAT en Steam Deck: Qué Formato Usar en SSD Externo", "formato ext4 btrfs ssd externo steam deck"],
  ["como-usar-un-ssd-externo-en-asus-rog-ally-sin-perder-rendimiento", "Cómo Ejecutar Juegos AAA desde un SSD Externo USB-C en ASUS ROG Ally", "juegos ssd externo asus rog ally"],
  ["como-usar-un-ssd-externo-usb4-en-lenovo-legion-go", "Cómo Aprovechar los Puertos USB4 de Lenovo Legion Go con un SSD Externo", "ssd externo usb4 lenovo legion go"],
  ["se-puede-conectar-disco-externo-a-nintendo-switch", "¿Se Puede Conectar un Disco Duro Externo USB a Nintendo Switch o Switch 2?", "conectar disco externo nintendo switch"],
  ["microsd-vs-ssd-externo-en-consolas-portatiles", "microSD UHS-I vs SSD Externo USB-C en Consolas Portátiles: Tiempos de Carga", "microsd vs ssd externo consolas portatiles"],
  ["tiempos-de-carga-reales-hdd-vs-ssd-externo-en-ps4-pro", "Tiempos de Carga Medidos: HDD Interno vs HDD Externo vs SSD Externo en PS4 Pro", "tiempos carga hdd vs ssd externo ps4 pro"],
  ["tiempos-de-transferencia-ps5-hdd-externo-vs-ssd-externo", "Cuánto Tarda Mover un Juego de 100 GB en PS5: HDD USB vs SSD USB 10 Gbps", "tiempo transferir 100gb ps5 hdd vs ssd"],
  ["como-hacer-copia-de-seguridad-partidas-ps5-en-usb", "Cómo Hacer Copia de Seguridad Completa de PS5 y Partidas en Disco Externo", "copia seguridad ps5 disco externo"],
  ["como-hacer-copia-de-seguridad-partidas-ps4-en-usb", "Cómo Guardar Partidas y Capturas de PS4 en un USB o Disco Externo", "guardar partidas ps4 en usb disco externo"],
  ["se-puede-usar-el-mismo-disco-externo-en-ps5-y-pc", "¿Se Puede Particionar un Disco Externo para Usarlo en PS5 y PC a la Vez?", "usar mismo disco externo ps5 y pc"],
  ["se-puede-usar-un-disco-externo-de-ps4-directo-en-ps5", "¿Puedo Desenchufar mi Disco Externo de PS4 y Conectarlo Directo a PS5?", "usar disco externo ps4 directo en ps5"],
  ["por-que-se-desconecta-el-disco-externo-en-ps4-o-ps5", "Por Qué Se Desconecta Solo el Disco Externo en PS4 o PS5 y Cómo Arreglarlo", "disco externo se desconecta solo ps4 ps5"],
  ["ahorro-de-energia-usb-en-modo-reposo-ps5-ps4", "Cómo Configurar la Alimentación USB en Modo Reposo de PS5 y PS4 para tu Disco", "alimentacion usb modo reposo ps5 disco externo"],
  ["es-malo-dejar-el-disco-externo-siempre-conectado-a-ps5", "¿Conviene Dejar el Disco Externo Siempre Conectado a la PS5 o Xbox?", "dejar disco externo siempre conectado ps5 xbox"],
  ["como-instalar-juegos-de-pc-game-pass-en-ssd-externo", "Cómo Instalar Juegos de Xbox Game Pass para PC en un SSD Externo", "instalar juegos game pass pc ssd externo"],
  ["como-mover-juegos-de-steam-a-un-disco-externo-sin-descargar", "Cómo Mover Juegos de Steam a un Disco Externo sin Volver a Descargarlos", "mover juegos steam a disco externo"],
  ["como-mover-juegos-de-epic-games-a-un-ssd-externo", "Cómo Mover Juegos de Epic Games Launcher a un SSD Externo Paso a Paso", "mover juegos epic games a ssd externo"],
  ["juegos-de-pc-desde-ssd-externo-pierden-fps", "¿Pierdes FPS al Jugar Juegos de PC desde un SSD Externo USB-C?", "jugar desde ssd externo pierde fps"],
  ["que-pasa-si-el-ssd-externo-se-calienta-jugando", "Calentamiento de SSD Externos en Sesiones Largas de Gaming: Cómo Controlarlo", "calentamiento ssd externo jugando"],
  ["hdd-externo-5400-vs-7200-rpm-en-consolas", "HDD Externo de 5.400 RPM vs 7.200 RPM en PS4, PS5 y Xbox: ¿Se Nota?", "hdd 5400 vs 7200 rpm consolas"],
  ["como-reconstruir-base-de-datos-ps4-ps5-con-disco-externo", "Cómo Reconstruir la Base de Datos en PS4 y PS5 sin Borrar Juegos del Disco Externo", "reconstruir base datos ps4 ps5 disco externo"],
  ["capacidad-maxima-disco-externo-xbox-series-x-s", "Capacidad Mínima y Máxima de Discos Externos en Xbox Series X|S (Hasta 16 TB)", "capacidad maxima disco externo xbox series"],
  ["se-puede-usar-un-hub-usb-con-disco-externo-en-xbox", "¿Admite Xbox Series X|S Conectar Discos Externos a Través de un Hub USB?", "hub usb disco externo xbox series"],
  ["cuantos-discos-externos-admite-xbox-series-x-a-la-vez", "Cuántos Discos Externos Simultáneos Soporta Xbox Series X|S (Hasta 3 Unidades)", "cuantos discos externos admite xbox series"],
  ["como-activar-quick-resume-con-juegos-en-disco-externo-xbox", "Cómo Funciona Quick Resume con Juegos Guardados en Disco Externo en Xbox", "quick resume disco externo xbox"],
  ["compatibilidad-disco-externo-ps3-fat32-limites", "Cómo Usar un Disco Duro Externo en PS3: Formato FAT32, MBR y Límites", "disco duro externo ps3 fat32 mbr"],
  ["compatibilidad-disco-externo-wii-u-cable-y", "Requisitos de Disco Duro Externo para Wii U: Por Qué Exige Cable en Y o Fuente", "disco externo wii u cable en y"],
  ["como-configurar-emuladores-batocera-en-ssd-externo", "Cómo Crear un SSD Externo de Emulación Retro con Batocera Arrancable", "crear ssd externo batocera emulacion"],
];
for (const [s, t, k] of CONSOLE_INFO_BASE) addItem("consolas", "informational", s, t, k);

// Fill remaining 65 informational items in consolas with specific console troubleshooting & technical setup guides
const CONSOLE_INFO_TEMPLATES = [
  ["como-liberar-espacio-sin-borrar-juegos-en", "Cómo Liberar Espacio sin Perder Partidas ni Juegos en", "liberar espacio sin borrar partidas"],
  ["velocidad-usb-real-de-los-puertos-de", "Velocidad Real de los Puertos USB y Almacenamiento en", "velocidad puertos usb"],
  ["errores-mas-comunes-al-formatear-disco-externo-en", "Errores Más Comunes al Formatear un Disco Externo en", "errores formatear disco externo"],
  ["hdd-vs-ssd-externo-para-archivar-juegos-en", "HDD Externo vs SSD Externo para Guardar Biblioteca de Juegos en", "hdd vs ssd externo juegos"],
  ["como-comprobar-salud-del-disco-externo-usado-en", "Cómo Revisar la Salud y Sectores de un Disco Externo Usado en", "salud disco externo usado en"],
];
for (const c of CONSOLES) {
  for (const [sp, tp, kp] of CONSOLE_INFO_TEMPLATES) {
    addItem("consolas", "informational", `${sp}-${c.id}`, `${tp} ${c.name}`, `${kp} ${c.name.toLowerCase()}`, {
      meta: { console: c.name, iface: c.iface },
    });
  }
}

// 4. MAC, IPHONE PRO Y CREADORES (target: 115 trans, 105 info)
const CREATOR_DEVICES = [
  { id: "macbook-air-m2-m3-m4", name: "MacBook Air M2, M3 y M4" },
  { id: "macbook-pro-m3-m4", name: "MacBook Pro M3 y M4 Pro/Max" },
  { id: "mac-mini-m4", name: "Mac Mini M4 y M4 Pro" },
  { id: "mac-studio", name: "Mac Studio M2/M4 Max y Ultra" },
  { id: "imac-24-m3-m4", name: "iMac 24 pulgadas M3 y M4" },
  { id: "ipad-pro-m4", name: "iPad Pro M4 USB-C Thunderbolt" },
  { id: "iphone-15-pro", name: "iPhone 15 Pro y 15 Pro Max" },
  { id: "iphone-16-pro", name: "iPhone 16 Pro y 16 Pro Max" },
  { id: "davinci-resolve", name: "DaVinci Resolve Studio" },
  { id: "final-cut-pro", name: "Final Cut Pro en Mac" },
  { id: "premiere-pro", name: "Adobe Premiere Pro y After Effects" },
  { id: "lightroom-photoshop", name: "Adobe Lightroom Classic y Photoshop" },
  { id: "blackmagic-pocket-6k", name: "Cámaras Blackmagic Pocket 4K/6K" },
  { id: "sony-fx3-a7s-iii", name: "Cámaras Sony FX3, A7S III y A7 IV" },
  { id: "canon-r5-nikon-z8", name: "Cámaras Canon EOS R5 y Nikon Z8" },
];
const CREATOR_TRANS_ANGLES = [
  ["mejores-ssd-externos-1tb-para", "Mejores SSD Externos de 1 TB para", "mejores ssd externos 1tb para"],
  ["mejores-ssd-externos-2tb-para", "Mejores SSD Externos de 2 TB para", "mejores ssd externos 2tb para"],
  ["mejores-ssd-externos-4tb-para", "Mejores SSD Externos de 4 TB para", "mejores ssd externos 4tb para"],
  ["mejores-ssd-externos-usb4-para", "Mejores SSD Externos USB4 / Thunderbolt para", "mejores ssd externos usb4 para"],
  ["mejores-discos-externos-backup-para", "Mejores Discos Externos de Respaldo y Archivo para", "mejores discos externos backup para"],
  ["mejores-discos-externos-economicos-para", "Mejores Discos Externos Económicos Compatibles con", "mejores discos externos economicos para"],
  ["mejores-discos-externos-profesionales-para", "Mejores Discos Externos Profesionales de Alto Rendimiento para", "mejores discos externos profesionales para"],
  ["mejores-carcasas-ssd-nvme-para", "Mejores Carcasas SSD NVMe USB-C / USB4 para", "mejores carcasas ssd nvme para"],
];
for (const d of CREATOR_DEVICES) {
  for (const [sp, tp, kp] of CREATOR_TRANS_ANGLES) {
    addItem("mac-y-creadores", "transactional", `${sp}-${d.id}`, `${tp} ${d.name}: Comparativa Técnica`, `${kp} ${d.name.toLowerCase()}`, {
      meta: { device: d.name },
    });
  }
}

const CREATOR_INFO_TOPICS = [
  ["como-grabar-prores-4k-60fps-en-ssd-externo-iphone-15-pro", "Cómo Grabar Apple ProRes 4K 60fps en SSD Externo con iPhone 15 Pro", "grabar prores 4k 60fps ssd externo iphone 15 pro"],
  ["como-grabar-prores-4k-120fps-en-ssd-externo-iphone-16-pro", "Requisitos de Velocidad para Grabar ProRes 4K 120fps en iPhone 16 Pro", "grabar prores 4k 120fps ssd externo iphone 16 pro"],
  ["cuanto-ocupa-un-minuto-de-prores-4k-en-ssd-externo", "Cuánto Ocupa 1 Minuto y 1 Hora de Apple ProRes 4K Log en un SSD Externo", "cuanto ocupa prores 4k en ssd externo"],
  ["por-que-iphone-pro-no-detecta-ssd-externo-usb-c", "Por Qué el iPhone 15/16 Pro No Detecta tu SSD Externo (Consumo y Cable)", "iphone pro no detecta ssd externo usb c"],
  ["limite-de-energia-4-5w-puerto-usb-c-iphone-pro", "Límite de 4,5 W del Puerto USB-C del iPhone Pro: Qué SSD Funcionan Sin Hub", "limite 4.5w usb c iphone pro ssd externo"],
  ["como-configurar-time-machine-en-disco-externo-macos", "Cómo Configurar Time Machine en un Disco Duro Externo en macOS Paso a Paso", "configurar time machine disco externo macos"],
  ["que-capacidad-necesita-un-disco-para-time-machine", "Qué Capacidad Necesita tu Disco Externo para Time Machine (Regla 2x–3x)", "que capacidad disco externo time machine"],
  ["apfs-vs-macos-plus-en-discos-externos-time-machine", "APFS vs Mac OS Plus (HFS+) para Time Machine y Discos Externos en Mac", "apfs vs hfs plus macos disco externo"],
  ["como-cifrar-copia-time-machine-con-filevault-en-mac", "Cómo Cifrar un Disco Externo de Time Machine en macOS sin Perder Velocidad", "cifrar disco externo time machine mac"],
  ["como-arrancar-macos-desde-un-ssd-externo-thunderbolt", "Cómo Instalar y Arrancar macOS Completo desde un SSD Externo USB4/Thunderbolt", "arrancar macos desde ssd externo"],
  ["como-mover-biblioteca-de-fotos-de-mac-a-disco-externo", "Cómo Mover la Fototeca de Apple Photos a un Disco Externo sin Romper iCloud", "mover fototeca apple photos disco externo"],
  ["como-mover-bibliotecas-final-cut-pro-a-ssd-externo", "Cómo Gestionar y Editar Bibliotecas de Final Cut Pro desde un SSD Externo", "bibliotecas final cut pro ssd externo"],
  ["como-configurar-cache-davinci-resolve-en-ssd-externo", "Cómo Configurar Caché, Proxies y Medios de DaVinci Resolve en SSD Externo", "cache proxies davinci resolve ssd externo"],
  ["velocidad-minima-ssd-externo-para-editar-4k-6k-8k", "Velocidad Mínima en MB/s para Editar Vídeo 4K H.265, ProRes 422 y 8K RAW", "velocidad minima ssd externo editar 4k 8k"],
  ["por-que-mac-apple-silicon-limita-ssd-20gbps-a-10gbps", "Por Qué Ningún Mac M1, M2, M3 o M4 Soporta USB 3.2 Gen 2x2 (20 Gbps)", "mac apple silicon no soporta usb 20gbps"],
  ["como-formatear-un-disco-externo-en-mac-con-utilidad-discos", "Cómo Formatear un Disco Externo en Mac con Utilidad de Discos (GUID + APFS/exFAT)", "formatear disco externo utilidad discos mac"],
  ["como-escribir-en-discos-ntfs-desde-mac-gratis-y-pago", "Cómo Escribir en un Disco Externo NTFS desde Mac (Paragon, Tuxera y Alternativas)", "escribir en disco ntfs desde mac"],
  ["es-seguro-editar-video-en-exfat-desde-mac", "Por Qué Muchos Editores Evitan exFAT para Proyectos Críticos en Mac (Journaling)", "riesgos exfat edicion video mac"],
  ["como-usar-dos-discos-externos-en-time-machine-rotacion", "Rotación Automática de Dos Discos Externos con Time Machine en macOS", "dos discos externos time machine mac"],
  ["como-excluir-carpetas-pesadas-de-time-machine", "Cómo Excluir Cachés y Archivos Pesados de Time Machine para Ahorrar Espacio", "excluir carpetas time machine mac"],
  ["como-reparar-un-disco-externo-en-mac-con-primera-ayuda", "Cómo Usar Primera Ayuda (fsck) en Utilidad de Discos para Reparar un Disco en Mac", "primera ayuda utilidad discos mac reparar"],
  ["como-instalar-aplicaciones-de-mac-en-un-ssd-externo", "Cómo Instalar Apps Grandes de macOS (Xcode, Logic, Juegos) en un SSD Externo", "instalar aplicaciones mac en ssd externo"],
  ["mac-mini-m4-256gb-con-ssd-externo-usb4-guia", "Cómo Ampliar un Mac Mini M4 de 256 GB con SSD Externo USB4 a Coste Mínimo", "ampliar mac mini m4 256gb con ssd externo"],
  ["como-evitar-el-aviso-disco-no-expulsado-correctamente-mac", "Solución al Aviso 'El Disco No Se Expulsó Correctamente' al Suspender el Mac", "aviso disco no expulsado correctamente mac"],
  ["como-descargar-tarjetas-sd-directo-a-ssd-sin-portatil", "Cómo Copiar Tarjetas SD a un SSD Externo sin Portátil (Con iPhone/iPad o Hub)", "copiar tarjeta sd a ssd externo sin laptop"],
  ["como-conectar-ssd-externo-a-camara-blackmagic-pocket", "Configuración de SSD Externo USB-C en Cámaras Blackmagic Pocket 4K y 6K", "ssd externo camara blackmagic pocket"],
  ["como-usar-ssd-externo-en-ipad-pro-para-final-cut-y-davinci", "Edición de Vídeo Directa desde SSD Externo en iPad Pro M4 (Final Cut y DaVinci)", "editar video desde ssd externo ipad pro"],
  ["como-activar-trim-en-ssd-externos-thunderbolt-en-mac", "Cómo Activar TRIM en SSD Externos Thunderbolt 4 en macOS con trimforce", "activar trim ssd externo thunderbolt mac"],
  ["flujo-de-respaldo-3-2-1-para-fotografos-y-filmmakers", "Flujo Profesional de Backup 3-2-1 en Rodajes con SSD Portátiles y HDD de Archivo", "flujo backup 3 2 1 fotografos filmmakers"],
  ["como-usar-carbon-copy-cloner-y-superduper-en-mac", "Carbon Copy Cloner vs Time Machine en Discos Externos para Mac", "carbon copy cloner vs time machine mac"],
];
for (const [s, t, k] of CREATOR_INFO_TOPICS) addItem("mac-y-creadores", "informational", s, t, k);

const CREATOR_INFO_ANGLES = [
  ["que-formato-de-disco-externo-usar-en", "Qué Formato de Archivos Elegir en tu Disco Externo para", "que formato disco externo usar en"],
  ["velocidad-recomendada-de-ssd-externo-para", "Qué Velocidad Real en MB/s Necesitas en un SSD Externo para", "velocidad recomendada ssd externo para"],
  ["como-configurar-backup-automatico-en-disco-externo-para", "Cómo Configurar Copias de Seguridad Automáticas con Disco Externo en", "backup automatico disco externo para"],
  ["como-solucionar-desconexiones-de-ssd-externo-en", "Cómo Solucionar Cortes y Desconexiones de SSD Externos en", "solucionar desconexiones ssd externo en"],
  ["cuanta-capacidad-tb-elegir-en-disco-externo-para", "Cuántos TB de Almacenamiento Externo Conviene Comprar para", "cuanta capacidad tb disco externo para"],
];
for (const d of CREATOR_DEVICES) {
  for (const [sp, tp, kp] of CREATOR_INFO_ANGLES) {
    addItem("mac-y-creadores", "informational", `${sp}-${d.id}`, `${tp} ${d.name}`, `${kp} ${d.name.toLowerCase()}`, {
      meta: { device: d.name },
    });
  }
}

// 5. CARCASAS NVME, DOCKING Y CABLES (target: 115 trans, 105 info)
const ENCLOSURE_MODELS = [
  { id: "ugreen-cm400-10gbps", name: "UGREEN CM400 M.2 NVMe 10 Gbps" },
  { id: "ugreen-usb4-40gbps", name: "UGREEN Carcasa M.2 NVMe USB4 40 Gbps" },
  { id: "asus-rog-strix-arion", name: "ASUS ROG Strix Arion M.2 NVMe" },
  { id: "acasis-tbu405pro-usb4", name: "Acasis TBU405Pro M.2 NVMe USB4 con Ventilador" },
  { id: "acasis-tbu401-40gbps", name: "Acasis TBU401 USB4 / Thunderbolt 4" },
  { id: "owc-express-1m2", name: "OWC Express 1M2 USB4 (Disipador Aluminio)" },
  { id: "sabrent-ec-snve", name: "Sabrent EC-SNVE M.2 NVMe/SATA Tool-Free" },
  { id: "sabrent-ec-tfne-thunderbolt", name: "Sabrent Thunderbolt 3/4 NVMe Enclosure" },
  { id: "satechi-usb4-nvme-pro", name: "Satechi USB4 NVMe SSD Pro Enclosure" },
  { id: "orico-m2-usb4-40gbps", name: "ORICO Carcasa M.2 NVMe USB4 40 Gbps" },
  { id: "orico-m2-10gbps-aluminio", name: "ORICO Carcasa M.2 NVMe 10 Gbps" },
  { id: "sharge-disk-2230", name: "Sharge Disk Carcasa Mini NVMe 2230 con Ventilador" },
  { id: "hagibis-magsafe-2230", name: "Hagibis Carcasa MagSafe M.2 2230 para iPhone Pro" },
  { id: "icy-box-ib-1817m-c31", name: "Icy Box IB-1817M-C31 M.2 NVMe Aluminio" },
  { id: "wavlink-usb4-nvme", name: "WAVLINK Carcasa M.2 NVMe USB4 40 Gbps" },
  { id: "maiwo-k1695-usb4", name: "MAIWO K1695 Carcasa NVMe USB4 ASM2464PD" },
  { id: "sabrent-ec-hd2b-dock", name: "Sabrent EC-HD2B Estación Docking Dual SATA Clonadora" },
  { id: "ugreen-dock-dual-sata", name: "UGREEN Estación Docking Dual SATA 2,5\"/3,5\"" },
  { id: "orico-dock-clonador-nvme", name: "ORICO Estación Docking Clonadora M.2 NVMe Dual" },
  { id: "startech-satdock2reu3", name: "StarTech Dual-Bay SATA Docking Clonadora" },
];
for (const e of ENCLOSURE_MODELS) {
  addItem("carcasas-y-docking", "transactional", `${e.id}-analisis-opiniones`, `${e.name}: Análisis de Velocidad, Temperatura y Controlador`, `${e.name.toLowerCase()} analisis opiniones`, {
    meta: { model: e.name },
  });
}
const ENC_PAIRS = [
  [0, 6], [1, 3], [1, 5], [1, 8], [2, 0], [3, 5], [3, 8], [4, 5], [5, 7], [6, 10],
  [8, 9], [9, 1], [11, 12], [13, 0], [14, 1], [15, 3], [16, 17], [16, 19], [17, 19], [18, 16],
];
for (const [a, b] of ENC_PAIRS) {
  const A = ENCLOSURE_MODELS[a];
  const B = ENCLOSURE_MODELS[b];
  addItem("carcasas-y-docking", "transactional", `${A.id}-vs-${B.id}`, `${A.name} vs ${B.name}: Comparativa Técnica`, `${A.name.toLowerCase()} vs ${B.name.toLowerCase()}`);
}
const CARCASAS_LISTS = [
  ["mejores-carcasas-nvme-m2-10gbps-calidad-precio", "Mejores Carcasas M.2 NVMe 10 Gbps Calidad-Precio (Sin Herramientas)", "mejores carcasas nvme 10gbps calidad precio"],
  ["mejores-carcasas-nvme-m2-20gbps-usb-3-2-gen-2x2", "Mejores Carcasas M.2 NVMe 20 Gbps (USB 3.2 Gen 2x2)", "mejores carcasas nvme 20gbps"],
  ["mejores-carcasas-nvme-usb4-chip-asm2464pd", "Mejores Carcasas NVMe USB4 con Chip ASMedia ASM2464PD (3.800 MB/s)", "mejores carcasas nvme asm2464pd"],
  ["mejores-carcasas-nvme-m2-2230-compactas", "Mejores Carcasas Mini M.2 2230 NVMe para Bolsillo e iPhone Pro", "mejores carcasas nvme 2230 compactas"],
  ["mejores-carcasas-nvme-con-ventilador-activo", "Mejores Carcasas M.2 NVMe con Ventilador Activo para Edición 4K", "mejores carcasas nvme con ventilador"],
  ["mejores-carcasas-nvme-con-proteccion-contra-escritura", "Mejores Carcasas NVMe con Interruptor Físico Contra Escritura (Write Protect)", "carcasas nvme interruptor proteccion escritura"],
  ["mejores-carcasas-dual-nvme-sata-m2", "Mejores Carcasas Universales Compatibles con M.2 NVMe y M.2 SATA", "mejores carcasas m2 nvme y sata dual"],
  ["mejores-carcasas-nvme-resistentes-agua-ip67", "Mejores Carcasas M.2 NVMe Rugerizadas IP66/IP67 Antigolpes", "mejores carcasas nvme resistentes agua ip67"],
  ["mejores-carcasas-disco-duro-2-5-sata-usb-c", "Mejores Carcasas para Discos Duros y SSD de 2,5\" SATA USB-C", "mejores carcasas disco duro 2.5 sata usb c"],
  ["mejores-carcasas-disco-duro-3-5-sata-fuente", "Mejores Carcasas para Discos Duros de 3,5\" SATA con Alimentación 12V", "mejores carcasas disco duro 3.5 sata"],
  ["mejores-cajas-externas-das-4-bahias-usb-c", "Mejores Cajas Externas DAS de 2, 4 y 5 Bahías USB-C / Thunderbolt", "mejores cajas externas das 4 bahias"],
  ["mejores-cajas-externas-das-raid-hardware", "Mejores Torres Externas DAS con RAID por Hardware para Editores", "mejores torres externas das raid"],
  ["mejores-adaptadores-sata-a-usb-3-0-y-usb-c", "Mejores Cables Adaptadores SATA a USB 3.0 y USB-C para Rescatar Discos", "mejores adaptadores sata a usb"],
  ["mejores-adaptadores-ide-y-sata-a-usb-discos-antiguos", "Mejores Adaptadores IDE + SATA a USB para Leer Discos Muy Antiguos", "mejores adaptadores ide sata a usb"],
  ["mejores-clonadores-de-discos-nvme-sin-pc", "Mejores Clonadores Offline de SSD M.2 NVMe sin Necesidad de Ordenador", "mejores clonadores ssd nvme sin pc"],
  ["mejores-clonadores-de-discos-sata-sin-pc", "Mejores Estaciones Clonadoras Offline de Discos SATA 2,5\" y 3,5\"", "mejores clonadores discos sata sin pc"],
  ["mejores-docks-thunderbolt-4-con-ranura-nvme", "Mejores Hubs y Docks Thunderbolt 4 con Ranura SSD M.2 NVMe Integrada", "docks thunderbolt 4 con ranura nvme"],
  ["mejores-docks-usb-c-con-bahia-ssd-para-mac-mini", "Mejores Bases Hub con Ranura SSD M.2 NVMe para Mac Mini M4/M2", "bases hub ssd m2 mac mini"],
  ["mejores-cables-usb4-40gbps-para-ssd-externos", "Mejores Cables USB4 / Thunderbolt 4 de 40 Gbps para SSD Externos", "mejores cables usb4 40gbps ssd externo"],
  ["mejores-cables-usb-c-10gbps-y-20gbps-datos", "Mejores Cables USB-C de Datos 10 Gbps y 20 Gbps para Discos Externos", "mejores cables usb c 10gbps 20gbps datos"],
  ["mejores-cables-usb-micro-b-3-0-repuesto-hdd", "Mejores Cables USB 3.0 Micro-B de Repuesto para WD, Seagate y Toshiba", "mejores cables usb micro b 3.0 disco duro"],
  ["mejores-cables-usb-c-en-angulo-90-grados-ssd", "Mejores Cables USB-C Cortos y en Ángulo de 90° para SSD en Móvil y Cámara", "cables usb c 90 grados ssd externo"],
  ["mejores-adaptadores-usb-a-a-usb-c-10gbps", "Mejores Adaptadores USB-A a USB-C de 10 Gbps que No Frenan tu SSD", "mejores adaptadores usb a a usb c 10gbps"],
  ["mejores-hubs-usb-alimentados-para-varios-discos", "Mejores Hubs USB 3.2 con Fuente Propia para Conectar Varios Discos Externos", "mejores hubs usb alimentados discos externos"],
  ["mejores-fundas-rigidas-eva-para-discos-externos", "Mejores Fundas Rígidas EVA Antigolpes para Discos Duros de 2,5\"", "mejores fundas rigidas disco duro externo"],
  ["mejores-fundas-para-ssd-portatiles-compactos", "Mejores Estuches Compactos para SSD Externos (Samsung T7, SanDisk, Crucial)", "mejores fundas ssd portatil"],
  ["mejores-maletines-aluminio-para-varios-discos-hdd", "Mejores Maletines Acolchados e Impermeables para Guardar 4 a 10 Discos 3,5\"", "mejores maletines para guardar varios discos duros"],
  ["mejores-cajas-protectoras-antiestaticas-hdd-3-5", "Mejores Cajas Protectoras Antiestáticas para Archivar Discos 3,5\" Sueltos", "cajas protectoras antiestaticas discos 3.5"],
  ["mejores-almohadillas-termicas-para-carcasas-nvme", "Mejores Thermal Pads de Silicona (1 mm a 2 mm) para Carcasas M.2 NVMe", "almohadillas termicas thermal pads carcasa nvme"],
  ["mejores-soportes-adhesivos-ssd-para-tapa-laptop", "Mejores Soportes Adhesivos y Magnéticos para Pegar el SSD al Portátil", "soportes adhesivos ssd externo portatil"],
  ["mejores-soportes-ssd-para-jaulas-de-camara-smallrig", "Mejores Abrazaderas y Soportes de SSD Externo para Rigs y Jaulas de Cámara", "soportes ssd externo jaula camara"],
  ["mejores-tarjetas-pcie-usb-3-2-20gbps-para-pc", "Mejores Tarjetas PCIe de Expansión USB-C 20 Gbps y USB4 para PC", "tarjetas pcie usb c 20gbps pc"],
  ["mejores-ssd-m2-internos-para-meter-en-carcasa-usb", "Mejores SSD M.2 NVMe Internos (1 TB a 4 TB) para Montar en Carcasa Externa", "mejores ssd m2 para carcasa externa"],
  ["mejores-hdd-internos-para-carcasa-externa-3-5", "Mejores Discos Duros Internos 3,5\" CMR para Montar en Carcasa USB Externa", "mejores hdd internos para carcasa externa"],
  ["mejores-carcasas-para-ssd-msata-antiguos", "Mejores Carcasas USB 3.0 para Reaprovechar SSD mSATA de Portátiles Viejos", "mejores carcasas ssd msata usb"],
  ["mejores-carcasas-para-ssd-apple-macbook-propietario", "Mejores Carcasas USB-C para SSD Propietarios de MacBook Air/Pro Antiguos", "carcasas ssd macbook antiguo 12 16 pines"],
  ["mejores-carcasas-doble-bahia-sata-2-5-raid", "Mejores Carcasas Doble Bahía 2,5\" SATA USB-C con RAID 0/1", "carcasas doble bahia 2.5 raid"],
  ["mejores-cajas-das-terramaster-d4-d5-d6", "TerraMaster D4-320, D5 Hybrid y D6-320: Comparativa de Cajas DAS USB-C", "terramaster d4 320 d5 hybrid analisis"],
  ["mejores-cajas-das-qnap-tr-002-tr-004", "QNAP TR-002 y TR-004: Análisis de Cajas de Expansión RAID USB-C", "qnap tr 002 tr 004 analisis"],
  ["mejores-cajas-das-owc-thunderbay-4-y-8", "OWC ThunderBay 4 y Express 4M2: Torres Thunderbolt para Profesionales", "owc thunderbay 4 express 4m2 analisis"],
];
for (const [s, t, k] of CARCASAS_LISTS) addItem("carcasas-y-docking", "transactional", s, t, k);

// Fill remaining 33 transactional in carcasas-y-docking via concrete spec matchups
const CARCASAS_EXTRA_TRANS = [
  ["mejores-carcasas-nvme-sin-tornillos-tool-free", "Mejores Carcasas M.2 NVMe Tool-Free de Montaje en 10 Segundos", "carcasas nvme sin tornillos tool free"],
  ["mejores-carcasas-nvme-con-pantalla-lcd-temperatura", "Mejores Carcasas M.2 NVMe con Pantalla LCD de Temperatura y Salud SMART", "carcasas nvme pantalla lcd smart"],
  ["mejores-carcasas-nvme-m2-compatibles-con-ps5", "Mejores Carcasas NVMe USB-C 10 Gbps Compatibles con PS5", "carcasas nvme compatibles ps5"],
  ["mejores-carcasas-nvme-m2-compatibles-con-mac-m4", "Mejores Carcasas M.2 NVMe USB4 Optimizadas para MacBook y Mac Mini M4", "carcasas nvme usb4 mac m4"],
  ["mejores-carcasas-nvme-m2-compatibles-con-iphone-16-pro", "Mejores Carcasas NVMe 2230/2280 para Grabar ProRes en iPhone 16 Pro", "carcasas nvme prores iphone 16 pro"],
  ["mejores-carcasas-nvme-economicas-menos-25-euros", "Mejores Carcasas M.2 NVMe Baratas por Menos de 25 Euros", "carcasas nvme baratas menos 25 euros"],
  ["mejores-carcasas-sata-2-5-transparentes-vs-aluminio", "Carcasas SATA 2,5\" Transparentes vs Aluminio: Mejores Modelos", "carcasas sata 2.5 transparentes vs aluminio"],
  ["mejores-carcasas-sata-3-5-con-ventilador-refrigeracion", "Mejores Carcasas 3,5\" con Ventilador para Discos de 7.200 RPM", "carcasas 3.5 con ventilador"],
  ["mejores-docks-sata-usb-c-una-bahia-vertical", "Mejores Bases Docking Verticales de 1 Bahía SATA 2,5\"/3,5\"", "bases docking 1 bahia sata usb c"],
  ["mejores-docks-multibahia-nvme-y-sata-hibridos", "Mejores Estaciones Docking Híbridas para M.2 NVMe y SATA 3,5\" a la Vez", "docking hibrida nvme y sata"],
  ["mejores-cables-thunderbolt-4-activos-2-metros", "Mejores Cables Thunderbolt 4 Activos de 2 Metros para Torres RAID", "cables thunderbolt 4 activos 2 metros"],
  ["mejores-cables-usb-c-cortos-15cm-para-ssd", "Mejores Cables USB-C Cortos de 15 a 30 cm de 20/40 Gbps para SSD", "cables usb c cortos 15cm 40gbps ssd"],
  ["mejores-fundas-impermeables-para-discos-externos", "Mejores Estuches Impermeables IP67 para Transportar Discos en Lluvia", "estuches impermeables discos duros externos"],
  ["mejores-organizadores-de-cables-y-discos-externos", "Mejores Bolsas Organizadoras Tech para Discos Externos, Cables y Hubs", "bolsas organizadoras discos externos cables"],
  ["mejores-disipadores-externos-para-carcasas-nvme", "Mejores Kits de Disipación de Aluminio y Grafeno para SSD M.2 Externos", "disipadores aluminio grafeno ssd m2 externo"],
  ["mejores-carcasas-nvme-2242-y-2260", "Mejores Carcasas Compatibles con Todos los Tamaños M.2 (2230, 2242, 2260, 2280)", "carcasas m2 2230 2242 2260 2280"],
  ["mejores-carcasas-externas-para-discos-sas", "Opciones y Cajas Externas para Leer Discos Empresariales SAS por USB", "cajas externas leer discos sas usb"],
  ["mejores-carcasas-nvme-con-cable-retractil-o-integrado", "Mejores Carcasas M.2 NVMe con Cable USB-C Integrado para Viajes", "carcasas nvme cable integrado"],
  ["mejores-carcasas-externas-2-5-resistentes-agua", "Mejores Carcasas 2,5\" SATA Antigolpes con Sellado de Silicona", "carcasas 2.5 sata antigolpes silicona"],
  ["mejores-carcasas-nvme-controlador-realtek-rtl9210b", "Mejores Carcasas M.2 con Chip Realtek RTL9210B (Menor Calor y Consumo)", "carcasas nvme chip realtek rtl9210b"],
  ["mejores-carcasas-nvme-controlador-jmicron-vs-asmedia", "Carcasas NVMe con Chip Realtek vs ASMedia vs JMicron: Mejores Opciones", "carcasas nvme realtek vs asmedia vs jmicron"],
  ["mejores-carcasas-usb4-para-ssd-gen4-wd-sn850x-990-pro", "Mejores Carcasas USB4 para Exprimir un Samsung 990 Pro o WD SN850X", "carcasas usb4 samsung 990 pro wd sn850x"],
  ["mejores-cajas-das-2-bahias-usb-c-raid-1", "Mejores Cajas Externas DAS de 2 Bahías USB-C con RAID 1 Espejo", "cajas das 2 bahias usb c raid 1"],
  ["mejores-cajas-das-5-bahias-usb-c-10gbps", "Mejores Torres DAS de 5 Bahías USB-C 10 Gbps para Estudios de Vídeo", "torres das 5 bahias usb c"],
  ["mejores-adaptadores-m2-nvme-a-usb-tipo-pendrive", "Mejores Adaptadores Abiertos M.2 NVMe a USB sin Carcasa para Técnicos", "adaptador abierto m2 nvme a usb"],
  ["mejores-cables-usb-c-a-usb-a-10gbps-para-ssd", "Mejores Cables USB-C a USB-A de 10 Gbps para PC sin Puerto Tipo C", "cables usb c a usb a 10gbps ssd"],
  ["mejores-etiquetadoras-para-organizar-discos-externos", "Mejores Etiquetadoras Térmicas para Catalogar Discos Externos y Cables", "etiquetadoras organizar discos externos"],
  ["mejores-carcasas-nvme-magsafe-con-carga-pass-through", "Mejores Carcasas SSD MagSafe con Puerto PD Pass-Through para iPhone Pro", "carcasas ssd magsafe carga pass through"],
  ["mejores-carcasas-externas-3-5-compatibles-24tb", "Mejores Carcasas Externas de 3,5\" Compatibles con Discos de 20 TB y 24 TB", "carcasas externas 3.5 compatibles 24tb"],
  ["mejores-estaciones-docking-4-bahias-sata", "Mejores Estaciones Docking de 4 Bahías SATA para Talleres y Migraciones", "estaciones docking 4 bahias sata"],
  ["mejores-carcasas-nvme-silenciosas-sin-ventilador-usb4", "Mejores Carcasas USB4 40 Gbps 100% Silenciosas sin Ventilador", "carcasas usb4 silenciosas sin ventilador"],
  ["mejores-cables-en-y-usb-3-0-micro-b", "Mejores Cables USB 3.0 en Y con Doble Alimentación para HDD 2,5\"", "cables usb 3.0 en y disco duro"],
  ["mejores-carcasas-externas-para-ssd-2-5-samsung-evo", "Mejores Carcasas USB-C para Reaprovechar un SSD SATA Samsung 870 EVO o Crucial MX500", "carcasas usb c ssd 870 evo mx500"],
];
for (const [s, t, k] of CARCASAS_EXTRA_TRANS) addItem("carcasas-y-docking", "transactional", s, t, k);

// Carcasas Informational (105 distinct guides)
const CARCASAS_INFO = [
  ["como-convertir-un-ssd-m2-interno-en-externo", "Cómo Convertir un SSD M.2 NVMe Interno en Disco Externo Paso a Paso", "convertir ssd m2 interno en externo"],
  ["como-convertir-un-disco-duro-de-laptop-viejo-en-externo", "Cómo Convertir el Disco Duro de un Portátil Viejo en Disco Externo USB", "convertir disco duro laptop viejo en externo"],
  ["como-convertir-un-hdd-de-3-5-de-pc-en-externo", "Cómo Reaprovechar un Disco Duro de 3,5\" de PC de Escritorio como Externo", "convertir disco 3.5 pc en externo"],
  ["diferencia-entre-m2-nvme-m-key-y-m2-sata-b-m-key", "M.2 NVMe (M-Key) vs M.2 SATA (B+M Key): Cómo Identificar tu SSD Antes de Comprar Carcasa", "diferencia m2 nvme m key y m2 sata"],
  ["como-colocar-almohadilla-termica-en-carcasa-nvme", "Cómo Instalar Correctamente los Thermal Pads en una Carcasa M.2 NVMe", "colocar thermal pad carcasa nvme"],
  ["como-clonar-un-disco-duro-con-estacion-docking-offline", "Cómo Clonar un Disco a Otro con una Estación Docking Offline sin PC", "clonar disco con estacion docking offline"],
  ["errores-al-clonar-con-docking-tamano-disco-destino", "Por Qué Falla el Clonado Offline en Docking: Regla del Disco Destino Mayor o Igual", "error clonado offline docking disco menor"],
  ["das-vs-nas-cual-conviene-para-tu-escritorio", "DAS (Direct Attached Storage) vs NAS: Velocidad, Coste y Cuándo Elegir Cada Uno", "das vs nas diferencias cual elegir"],
  ["como-saber-si-una-carcasa-usb-soporta-uasp-y-trim", "Cómo Comprobar en Windows y Mac si tu Carcasa USB Soporta UASP y TRIM", "comprobar uasp y trim carcasa usb"],
  ["chip-asm2464pd-vs-jhl7440-en-carcasas-usb4", "ASMedia ASM2464PD vs Intel JHL7440 en Carcasas USB4/Thunderbolt: Velocidad Real", "asm2464pd vs jhl7440 carcasa usb4"],
  ["chip-rtl9210b-vs-jms583-en-carcasas-nvme-10gbps", "Realtek RTL9210B vs JMicron JMS583: Por Qué el Chip Define Calor y Estabilidad", "rtl9210b vs jms583 carcasa nvme"],
  ["por-que-una-carcasa-nvme-se-calienta-tanto", "Por Qué Quema una Carcasa de Aluminio NVMe (Señal de Buena Disipación vs Peligro)", "por que carcasa nvme se calienta"],
  ["que-grosor-de-ssd-2-5-cabe-en-carcasas-externas", "Grosor 7 mm vs 9,5 mm vs 15 mm en Discos 2,5\": Qué Carcasa Necesitas", "grosor 7mm 9.5mm 15mm carcasa disco 2.5"],
  ["por-que-un-disco-3-5-no-funciona-con-adaptador-usb-sin-corriente", "Por Qué un Disco de 3,5\" Necesita Adaptador de 12 V y No Arranca Solo con USB", "disco 3.5 necesita 12v adaptador usb"],
  ["como-elegir-cable-usb-c-correcto-para-ssd-externo", "Cómo Identificar un Cable USB-C de 480 Mbps vs 10 Gbps vs 40 Gbps", "identificar cable usb c 10gbps 40gbps"],
  ["longitud-maxima-de-un-cable-usb-para-discos-externos", "Longitud Máxima Recomendada para Cables USB 3.0, 10 Gbps, 20 Gbps y USB4", "longitud maxima cable usb disco externo"],
  ["como-actualizar-firmware-de-carcasa-nvme-realtek-asmedia", "Cómo Actualizar el Firmware de una Carcasa NVMe para Corregir Desconexiones", "actualizar firmware carcasa nvme"],
  ["como-activar-modo-raid-0-1-jbod-en-caja-das", "Cómo Configurar RAID 0, RAID 1 y JBOD en una Caja Externa DAS con Interruptores DIP", "configurar raid 0 1 jbod caja externa das"],
  ["ventajas-y-riesgos-de-jbod-vs-raid-0-en-cajas-externas", "JBOD vs RAID 0 vs Individual en Cajas Externas Multibahía", "jbod vs raid 0 cajas externas"],
  ["como-rescatar-archivos-de-un-portatil-roto-con-carcasa-usb", "Cómo Sacar Fotos y Documentos del Disco de un Portátil que No Enciende", "sacar archivos disco portatil roto con carcasa"],
  ["compatibilidad-de-ssd-pcie-gen5-en-carcasas-usb4", "¿Merece la Pena Poner un SSD PCIe Gen 5 en una Carcasa USB4? Consumo y Calor", "ssd pcie gen 5 en carcasa usb4"],
  ["ssd-con-disipador-ps5-cabe-en-carcasa-externa", "¿Cabe un SSD M.2 con Disipador de PS5 Dentro de una Carcasa Externa?", "ssd m2 con disipador cabe en carcasa externa"],
  ["que-significan-los-simbolos-de-los-puertos-usb-c", "Guía Visual de Símbolos en Puertos USB-C (SS, 10, 20, Rayo Thunderbolt, 40)", "simbolos puertos usb c velocidad"],
  ["como-evitar-que-un-hub-usb-c-desconecte-tus-discos", "Por Qué los Hubs USB-C Sin Fuente Propia Desconectan Discos Externos", "hub usb c desconecta discos externos"],
  ["carcasa-nvme-con-ventilador-vs-disipacion-pasiva", "Carcasa NVMe con Ventilador vs Aluminio Pasivo: Ruido, Polvo y Rendimiento", "carcasa nvme ventilador vs pasivo"],
];
for (const [s, t, k] of CARCASAS_INFO) addItem("carcasas-y-docking", "informational", s, t, k);

// Fill remaining 80 distinct informational topics in carcasas-y-docking
const CARCASAS_INFO_EXTRA = [
  ["como-saber-si-un-ssd-de-portatil-es-sata-o-nvme", "Cómo Saber si el SSD M.2 de tu Portátil Viejo es SATA o NVMe antes de Comprar Carcasa"],
  ["como-quitar-tornillo-atascado-en-carcasa-nvme", "Cómo Montar el Sujetador de Goma o Tornillo M.2 sin Dañar el PCB del SSD"],
  ["cuanto-ancho-de-banda-pierde-un-adaptador-usb-a-c", "Cuánta Velocidad Pierde un SSD al Usar un Adaptador USB-C a USB-A"],
  ["por-que-una-carcasa-usb4-baja-a-10gbps-en-algunos-pc", "Por Qué una Carcasa USB4 Solo Alcanza 1.000 MB/s en Puertos USB 3.2"],
  ["que-es-el-modo-hibernacion-automatica-en-carcasas-nvme", "Tiempo de Suspensión (10 min) en Carcasas NVMe: Cómo Afecta a Mac y Linux"],
  ["como-usar-una-carcasa-nvme-con-proteccion-escritura-para-forense", "Para Qué Sirve el Botón Físico Solo Lectura en una Carcasa NVMe"],
  ["diferencia-entre-docking-station-y-carcasa-cerrada", "Estación Docking Abierta vs Carcasa Cerrada: Polvo, Calor y Uso Diario"],
  ["es-seguro-cambiar-discos-en-caliente-hot-swap-en-docking", "Cómo Hacer Intercambio en Caliente (Hot-Swap) Seguro en una Estación Docking"],
  ["por-que-una-estacion-docking-no-detecta-disco-de-16tb", "Límite de Capacidad en Carcasas y Docks Antiguos (2 TB, 8 TB, 16 TB y 24 TB)"],
  ["como-alimentar-dos-discos-externos-en-una-tablet", "Cómo Conectar Dos Discos Externos a un iPad o Tablet con Hub USB-C PD"],
  ["cables-usb-c-certificados-usb-if-como-reconocerlos", "Cómo Comprobar si un Cable USB-C Está Certificado por USB-IF o Thunderbolt"],
  ["por-que-un-cable-thunderbolt-3-no-siempre-va-a-40gbps", "Cables Thunderbolt 3 Pasivos de 20 Gbps vs 40 Gbps: Cómo Distinguirlos"],
  ["como-reparar-puerto-suelto-de-carcasa-externa-hdd", "Qué Hacer si Se Rompe el Conector Micro-B de tu Carcasa Externa"],
  ["se-puede-sacar-un-hdd-de-su-carcasa-original-y-ponerlo-en-otra", "¿Puedes Sacar el Disco de un WD o Seagate y Meterlo en Otra Carcasa USB?"],
  ["cifrado-de-puente-usb-en-wd-my-book-cuidado-al-cambiar-carcasa", "Cuidado con el Cifrado en Placa Puente USB de WD al Cambiar de Carcasa"],
  ["como-medir-consumo-de-tu-carcasa-nvme-con-medidor-usb", "Cómo Medir los Amperios y Vatios Reales de una Carcasa NVMe por USB-C"],
  ["compatibilidad-de-carcasas-usb4-con-thunderbolt-3-antiguo", "Compatibilidad Real entre Carcasas USB4 ASM2464PD y Macs Thunderbolt 3"],
  ["por-que-algunos-ssd-nvme-consumen-demasiado-en-carcasa-usb", "Los SSD M.2 Más Fríos y de Menor Consumo para Meter en Carcasa Externa"],
  ["ssd-nvme-sin-dram-en-carcasa-externa-rendimiento", "¿Cómo Rinde un SSD NVMe HMB (sin DRAM) Dentro de una Carcasa USB?"],
  ["como-configurar-un-das-de-4-bahias-en-raid-5-para-edicion", "RAID 5 en Cajas Externas DAS de 4 Bahías: Velocidad y Protección ante 1 Fallo"],
  ["que-pasa-si-falla-la-caja-das-en-raid-hardware", "Qué Ocurre con tus Datos si Se Estropea la Controladora de una Caja DAS RAID"],
  ["software-raid-macos-vs-raid-hardware-en-caja-das", "RAID por Software (macOS / Windows) vs RAID por Hardware en Torres Externas"],
  ["como-usar-un-adaptador-sata-usb-para-borrar-discos-viejos", "Cómo Borrar de Forma Segura Discos de PC Antiguos con un Adaptador SATA-USB"],
  ["diferencia-entre-usb-type-c-y-thunderbolt-4-fisicamente", "USB-C vs Thunderbolt 4: Mismo Conector, Distintas Capacidades Explicadas"],
  ["como-conectar-carcasa-nvme-a-movil-android-para-grabar-video", "Cómo Grabar Vídeo 4K Pro en Android Directamente a una Carcasa NVMe 2230"],
  ["como-usar-carcasa-magsafe-nvme-en-iphone-sin-funda-o-con-funda", "Fuerza Magnética y Temperatura al Usar Carcasas MagSafe en iPhone 15/16 Pro"],
  ["por-que-no-debes-usar-carcasa-nvme-sin-thermal-pad", "Qué Ocurre si Montas un SSD NVMe en Carcasa de Aluminio sin Almohadilla Térmica"],
  ["grosor-ideal-del-thermal-pad-en-carcasas-nvme", "Thermal Pad de 0,5 mm, 1 mm o 1,5 mm: Cómo Lograr Contacto Perfecto con la Tapa"],
  ["como-evitar-estatica-al-montar-un-ssd-en-carcasa", "Precauciones Antiestáticas Básicas al Montar un SSD M.2 o HDD en una Carcasa"],
  ["como-probar-una-carcasa-nvme-nueva-en-5-minutos", "Checklist de 5 Minutos para Probar Velocidad, TRIM y Estabilidad en Carcasa Nueva"],
  ["puedo-usar-un-ssd-nvme-de-doble-cara-en-carcasa-externa", "SSD M.2 de Una Cara vs Doble Cara: Compatibilidad con Carcasas Externas Finas"],
  ["como-leer-un-ssd-de-macbook-pro-2015-por-usb", "Cómo Recuperar Datos de un SSD de MacBook Air/Pro 2013–2017 con Adaptador USB"],
  ["adaptador-cfexpress-vs-carcasa-nvme-2230-para-camaras", "Adaptadores CFexpress Tipo B con SSD 2230 vs Grabación Directa a Carcasa USB-C"],
  ["como-conectar-un-disco-externo-a-un-dock-con-pantalla-4k", "Ancho de Banda Compartido: Conectar un SSD Externo al Mismo Dock que tu Monitor 4K"],
  ["que-es-usb-pd-pass-through-en-carcasas-y-hubs-ssd", "Cómo Funciona la Carga Pass-Through de 100 W en Carcasas SSD para Móvil y Laptop"],
  ["diferencia-entre-carcasa-nvme-10gbps-y-40gbps-en-uso-real", "Carcasa NVMe 10 Gbps (25 €) vs USB4 40 Gbps (90 €): Cuándo Compensa la Diferencia"],
  ["por-que-una-carcasa-m2-no-reconoce-un-ssd-sata", "Por Qué una Carcasa Solo NVMe No Reconoce un SSD M.2 SATA (y Cómo Comprobarlo)"],
  ["como-activar-expulsion-rapida-en-estaciones-docking", "Configuración de Extracción Segura para Estaciones Docking Multidisco en Windows"],
  ["como-almacenar-discos-sueltos-para-docking-sin-danarlos", "Cómo Guardar Discos 3,5\" Sueltos Usados en Docking (Fundas Antiestáticas y Humedad)"],
  ["que-es-el-puente-usb-a-sata-asmedia-asm1153e", "Chips Puente SATA-USB (ASM1153E, VL716, JMS578): Cuál Es Más Estable"],
  ["como-actualizar-pc-antiguo-con-tarjeta-pcie-usb-c", "Cómo Añadir Puertos USB-C 20 Gbps a un PC de Escritorio Antiguo vía PCIe"],
  ["problemas-comunes-de-cables-usb-c-baratos-en-ssd", "Cómo un Cable USB-C Defectuoso Provoca Corrupción de Datos y Errores CRC"],
  ["como-saber-si-un-cable-es-usb-3-0-mirando-los-pines", "Cómo Identificar un Cable USB 3.0 Real Mirando el Color y los 9 Pines Internos"],
  ["diferencia-entre-carcasa-externa-y-bahia-extraible-pc", "Bahía Extraíble Interna 5,25\" vs Estación Docking Externa USB para Backups"],
  ["como-clonar-un-ssd-pequeno-a-uno-grande-con-carcasa-usb", "Cómo Clonar tu SSD Interno de 512 GB a uno de 2 TB Usando una Carcasa USB"],
  ["que-hacer-cuando-la-carcasa-nvme-no-pasa-smart", "Cómo Leer los Datos S.M.A.R.T. a Través de Carcasas USB con smartctl (-d sntrealtek)"],
  ["compatibilidad-de-carcasas-nvme-con-macos-sequoia", "Estabilidad de Carcasas NVMe USB4 y 10 Gbps en macOS Moderno"],
  ["como-usar-una-carcasa-ssd-como-disco-de-trabajo-en-linux", "Montaje Automático (fstab/udev) de Carcasas SSD NVMe en Linux sin Errores"],
  ["cuanto-calor-disipa-el-aluminio-anodizado-vs-plastico-en-carcasas", "Carcasa de Aluminio vs Plástico ABS en SSD NVMe: Diferencia Real en Grados °C"],
  ["como-elegir-adaptador-de-corriente-para-hub-usb-multidisco", "Cálculo de Amperaje Necesario en un Hub USB Alimentado para 4 Discos Externos"],
  ["puedo-usar-una-estacion-docking-para-recuperar-datos-de-un-hdd", "Cuándo Usar una Docking SATA para Recuperar Datos y Cuándo Conectar por SATA Directo"],
  ["como-evitar-que-se-suelte-el-cable-de-tu-ssd-en-rodajes", "Sujeción de Cables USB-C con Bloqueo y Abrazaderas en Rigs de Vídeo"],
  ["diferencia-entre-usb-3-2-y-esata-en-discos-externos", "Qué Pasó con eSATA y Por Qué USB-C 10 Gbps / USB4 Lo Reemplazó"],
  ["como-montar-un-ssd-externo-casero-de-4tb-mas-barato", "Guía de Ahorro: Cómo Montar tu Propio SSD Externo de 4 TB con Carcasa y Ahorrar 30%"],
  ["como-montar-un-disco-externo-de-16tb-casero-con-carcasa", "Cómo Montar un Disco Externo de Sobremesa de 16 TB CMR Eligiendo tu Propio HDD"],
  ["que-es-el-soporte-bot-vs-uasp-en-carcasas-usb", "BOT (Bulk-Only Transport) vs UASP: Diferencia de Velocidad y Colas de Comandos"],
  ["como-desactivar-led-molesto-en-carcasas-y-discos-externos", "Cómo Atenuar o Tapar LEDs Muy Brillantes en Carcasas y Discos de Sobremesa"],
  ["carcasas-nvme-con-formato-2230-ventajas-y-limitaciones", "Ventajas y Limitaciones Térmicas de las Carcasas Mini M.2 2230"],
  ["por-que-los-discos-2-5-de-15mm-no-caben-en-carcasas-finas", "Cómo Medir tu Disco 2,5\" (Seagate 4 TB/5 TB de 15 mm) Antes de Comprar Carcasa"],
  ["como-usar-un-hub-thunderbolt-para-conectar-3-ssd-a-la-vez", "Encadenar (Daisy Chain) y Conectar Múltiples SSD en un Dock Thunderbolt 4"],
  ["que-pasa-si-conectas-un-disco-sata-2-en-carcasa-usb-3-0", "Velocidad Real al Reaprovechar un Disco Viejo SATA II en una Carcasa USB 3.0"],
  ["como-saber-si-el-fallo-es-de-la-carcasa-o-del-disco-duro", "Diagnóstico Rápido: Cómo Saber si Falló la Carcasa USB o el Disco Interno"],
  ["como-usar-un-cable-usb-c-con-pantalla-de-vatios-para-diagnosticar-ssd", "Usar un Cable USB-C con Vatímetro para Detectar Fallos de Energía en Discos Externos"],
  ["diferencia-entre-clonado-sector-por-sector-y-clonado-inteligente", "Clonado Sector por Sector en Docking vs Clonado Inteligente por Software"],
  ["como-proteger-carcasas-externas-en-estudios-con-ninos-o-mascotas", "Sujeción Anticaídas para Discos de Sobremesa y Torres DAS en Casa"],
  ["compatibilidad-de-cajas-das-con-smart-y-monitoreo-discos", "Cómo Ver la Temperatura y Salud S.M.A.R.T. de Cada Bahía en una Caja DAS"],
  ["que-es-el-protocolo-usb-attached-scsi-en-linux-y-mac", "Soporte UASP en macOS y Linux: Qué Controladores Dan Menos Problemas"],
  ["como-usar-un-ssd-nvme-externo-para-arrancar-multiples-sistemas", "Multiboot en una Carcasa NVMe USB-C: Windows, Linux y Herramientas de Rescate"],
  ["por-que-una-carcasa-usb-3-2-no-permite-actualizar-firmware-del-ssd", "Por Qué Algunos Programas de Fabricante No Detectan el SSD Dentro de una Carcasa"],
  ["como-elegir-caja-externa-silenciosa-para-discos-ironwolf-o-exos", "Cómo Elegir una Caja 3,5\" con Gomas Antivibración para Discos de 7.200 RPM"],
  ["como-conectar-un-ssd-externo-a-un-proyector-portatil", "Conectar Carcasas SSD y Discos Externos a Proyectores Portátiles USB-C"],
  ["diferencia-entre-hub-usb-c-5gbps-y-10gbps-para-discos", "Hub USB-C de 5 Gbps vs 10 Gbps: Impacto Real en Transferencia de SSD Externos"],
  ["como-crear-un-kit-de-rescate-tecnico-con-carcasa-nvme", "Kit Técnico Esencial: Carcasa NVMe + Adaptador SATA + Cables para Reparar PCs"],
  ["por-que-no-conviene-usar-adaptadores-magneticos-usb-c-en-ssd", "Riesgos de los Conectores Magnéticos USB-C Baratos en SSD Externos"],
  ["como-verificar-velocidad-cable-thunderbolt-4-real", "Cómo Comprobar si tu Cable USB4/Thunderbolt 4 Rinde Realmente a 40 Gbps"],
  ["como-reemplazar-el-ventilador-de-una-caja-das-ruidosa", "Cómo Reducir el Ruido de Ventilador en Torres Externas DAS de 4 Bahías"],
  ["que-es-el-soporte-ncq-en-carcasas-sata-externas", "Native Command Queuing (NCQ) en Carcasas SATA USB: Por Qué Acelera Lecturas"],
  ["como-evitar-interferencias-wifi-2-4ghz-por-cables-usb-3-0", "Interferencias de Cables USB 3.0 Mal Apantallados con WiFi 2,4 GHz y Ratones"],
  ["guia-de-mantenimiento-de-puertos-usb-c-en-discos-y-carcasas", "Cómo Limpiar Puertos USB-C con Aire Comprimido y Alcohol Isopropílico sin Dañarlos"],
  ["cuanto-dura-una-carcasa-nvme-y-cuando-actualizarla", "Cuándo Conviene Actualizar tu Carcasa NVMe de 10 Gbps a USB4 40 Gbps"],
];
for (const [s, t] of CARCASAS_INFO_EXTRA) addItem("carcasas-y-docking", "informational", s, t, s.replace(/-/g, " "));

// 6. SERVIDORES NAS Y COPIAS DE SEGURIDAD (target: 105 trans, 115 info)
const NAS_MODELS = [
  { id: "synology-ds223j", name: "Synology DiskStation DS223j" },
  { id: "synology-ds223", name: "Synology DiskStation DS223" },
  { id: "synology-ds224-plus", name: "Synology DiskStation DS224+" },
  { id: "synology-ds423-plus", name: "Synology DiskStation DS423+" },
  { id: "synology-ds923-plus", name: "Synology DiskStation DS923+" },
  { id: "synology-ds1522-plus", name: "Synology DiskStation DS1522+" },
  { id: "synology-beestation", name: "Synology BeeStation 4 TB" },
  { id: "qnap-ts-233", name: "QNAP TS-233 (2 Bahías)" },
  { id: "qnap-ts-264", name: "QNAP TS-264 (2 Bahías 2.5GbE)" },
  { id: "qnap-ts-464", name: "QNAP TS-464 (4 Bahías 2.5GbE)" },
  { id: "ugreen-nasync-dxp2800", name: "UGREEN NASync DXP2800" },
  { id: "ugreen-nasync-dxp4800-plus", name: "UGREEN NASync DXP4800 Plus" },
  { id: "terramaster-f2-424", name: "TerraMaster F2-424 (2.5GbE)" },
  { id: "terramaster-f4-424", name: "TerraMaster F4-424 Pro" },
  { id: "asustor-drivestor-2-pro", name: "ASUSTOR Drivestor 2 Pro Gen 2" },
  { id: "asustor-lockerstor-4-gen2", name: "ASUSTOR Lockerstor 4 Gen 2" },
  { id: "wd-red-plus-nas", name: "WD Red Plus CMR para NAS" },
  { id: "wd-red-pro-nas", name: "WD Red Pro 7200 RPM para NAS" },
  { id: "seagate-ironwolf-nas", name: "Seagate IronWolf CMR para NAS" },
  { id: "seagate-ironwolf-pro-nas", name: "Seagate IronWolf Pro para NAS" },
  { id: "toshiba-n300-nas", name: "Toshiba N300 CMR para NAS" },
  { id: "wd-my-cloud-home", name: "WD My Cloud Home (Nube Personal)" },
];
for (const n of NAS_MODELS) {
  addItem("nas-y-backups", "transactional", `${n.id}-analisis-opiniones`, `${n.name}: Análisis Técnico, Consumo y Opiniones Reales`, `${n.name.toLowerCase()} analisis opiniones`, {
    meta: { model: n.name },
  });
}
const NAS_PAIRS = [
  [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [2, 8], [3, 9], [4, 9], [2, 10], [3, 11],
  [4, 11], [8, 10], [9, 11], [2, 12], [3, 13], [0, 7], [6, 21], [0, 6], [8, 14], [9, 15],
  [16, 17], [16, 18], [17, 19], [18, 19], [16, 20], [18, 20], [17, 20], [19, 20], [10, 12], [11, 13],
];
for (const [a, b] of NAS_PAIRS) {
  const A = NAS_MODELS[a];
  const B = NAS_MODELS[b];
  addItem("nas-y-backups", "transactional", `${A.id}-vs-${B.id}`, `${A.name} vs ${B.name}: Comparativa Completa`, `${A.name.toLowerCase()} vs ${B.name.toLowerCase()}`);
}
const NAS_LISTS = [
  ["mejores-nas-2-bahias-calidad-precio", "Mejores Servidores NAS de 2 Bahías Calidad-Precio para Casa", "mejores nas 2 bahias calidad precio"],
  ["mejores-nas-4-bahias-para-hogar-y-pyme", "Mejores Servidores NAS de 4 Bahías para Hogar Avanzado y Pymes", "mejores nas 4 bahias hogar pyme"],
  ["mejores-nas-para-plex-y-transcodificacion-4k", "Mejores Servidores NAS para Plex y Jellyfin con Transcodificación 4K", "mejores nas para plex 4k"],
  ["mejores-nas-para-reemplazar-google-photos-y-icloud", "Mejores NAS Domésticos para Sustituir Google Fotos e iCloud (Immich/Synology Photos)", "mejores nas sustituir google fotos icloud"],
  ["mejores-nas-silenciosos-para-salon-o-dormitorio", "Mejores Servidores NAS Silenciosos (Incluyendo Modelos All-Flash NVMe)", "mejores nas silenciosos salon"],
  ["mejores-nas-all-flash-nvme-m2", "Mejores Servidores NAS All-Flash M.2 NVMe (Asustor Flashstor, TerraMaster, UGREEN)", "mejores nas all flash nvme"],
  ["mejores-nas-con-red-2-5gbe-y-10gbe", "Mejores Servidores NAS con Red 2.5GbE y 10GbE para Edición de Vídeo", "mejores nas 2.5gbe 10gbe"],
  ["mejores-nas-baratos-para-principiantes", "Mejores Servidores NAS Baratos y Fáciles para Empezar desde Cero", "mejores nas baratos principiantes"],
  ["mejores-nas-para-fotografos-y-estudios-video", "Mejores Servidores NAS para Estudios de Fotografía y Vídeo 4K", "mejores nas fotografos estudios video"],
  ["mejores-nas-para-pequenas-empresas-oficinas", "Mejores Servidores NAS para Pequeñas Empresas y Trabajo en Equipo", "mejores nas pequenas empresas oficinas"],
  ["mejores-nas-para-camaras-ip-videovigilancia", "Mejores Servidores NAS para Grabar Cámaras de Seguridad IP 24/7", "mejores nas camaras ip videovigilancia"],
  ["mejores-nas-para-docker-y-homelab", "Mejores Servidores NAS con CPU x86 para Docker, Home Assistant y Contenedores", "mejores nas docker homelab"],
  ["mejores-nas-para-time-machine-en-red", "Mejores Servidores NAS para Copias Automáticas de Time Machine en Mac", "mejores nas time machine mac"],
  ["mejores-discos-duros-4tb-para-nas-cmr", "Mejores Discos Duros de 4 TB CMR para NAS 24/7 (Silencio y Fiabilidad)", "mejores discos duros 4tb para nas"],
  ["mejores-discos-duros-8tb-para-nas-cmr", "Mejores Discos Duros de 8 TB CMR para NAS: Relación Precio/TB", "mejores discos duros 8tb para nas"],
  ["mejores-discos-duros-12tb-y-16tb-para-nas", "Mejores Discos Duros de 12 TB y 16 TB de Helio para NAS", "mejores discos duros 12tb 16tb para nas"],
  ["mejores-discos-duros-20tb-y-24tb-para-nas", "Mejores Discos Duros de 20 TB y 24 TB para NAS de Gran Capacidad", "mejores discos duros 20tb 24tb para nas"],
  ["mejores-ssd-nvme-para-cache-de-nas", "Mejores SSD M.2 NVMe de Alta Resistencia (TBW) para Caché de NAS", "mejores ssd nvme cache nas"],
  ["mejores-ssd-sata-2-5-para-nas-silencioso", "Mejores SSD SATA de 2,5\" para Montar un NAS 100% Silencioso", "mejores ssd sata para nas"],
  ["mejores-sai-ups-para-proteger-nas-y-discos-externos", "Mejores SAI / UPS con Conexión USB para Apagado Seguro de NAS y Discos", "mejores sai ups para nas discos externos"],
  ["mejores-switches-2-5gbe-para-acelerar-tu-nas", "Mejores Switches 2.5GbE Económicos para Multiplicar la Velocidad de tu NAS", "mejores switches 2.5gbe para nas"],
  ["mejores-discos-externos-para-hacer-backup-de-tu-nas", "Mejores Discos Duros Externos USB para Copia 3-2-1 de un Servidor NAS", "mejores discos externos backup de nas"],
  ["mejores-discos-externos-cifrados-con-teclado-pin-hardware", "Mejores Discos Externos Cifrados con Teclado PIN Físico (Apricorn, Kingston, iStorage)", "discos externos cifrados teclado pin"],
  ["mejores-memorias-usb-cifradas-aes-256-hardware", "Mejores Memorias USB Cifradas por Hardware AES-256 (Kingston IronKey, Apricorn)", "memorias usb cifradas hardware aes 256"],
  ["mejores-cajas-fuertes-ignifugas-para-discos-externos", "Mejores Cajas Fuertes Ignífugas e Impermeables para Guardar Discos Externos", "cajas fuertes ignifugas discos duros externos"],
  ["mejores-discos-externos-para-copia-offsite-en-otro-lugar", "Mejores Discos Portátiles para Mantener una Copia Offsite Fuera de Casa", "discos externos copia offsite"],
  ["mejores-servicios-nube-para-combinar-con-disco-externo", "Mejores Servicios de Nube Cifrada (Backblaze B2, Wasabi, Proton) para Regla 3-2-1", "mejores servicios nube backup 3 2 1"],
  ["mejores-programas-backup-automatico-windows-mac", "Mejores Programas de Copias de Seguridad Automáticas a Disco Externo (Gratis y Pago)", "mejores programas backup disco externo"],
  ["mejores-discos-duros-externos-para-copias-de-servidores-pyme", "Mejores Discos Externos de Gran Capacidad para Rotación de Backups en Pymes", "discos externos backups servidores pyme"],
  ["mejores-nas-synology-gama-domestica-y-plus", "Guía de Compra de NAS Synology: Serie J vs Value vs Plus Explicadas", "mejores nas synology comparativa"],
  ["mejores-nas-qnap-gama-domestica-y-profesional", "Guía de Compra de NAS QNAP: TS-233 vs TS-264 vs TS-464 vs TVS", "mejores nas qnap comparativa"],
  ["mejores-nas-ugreen-nasync-gama-completa", "Gama UGREEN NASync (DXP2800, DXP4800, DXP6800 Pro): Comparativa", "mejores nas ugreen nasync comparativa"],
  ["mejores-nas-terramaster-gama-completa", "Gama NAS TerraMaster (F2-424, F4-424, F6-424): Comparativa", "mejores nas terramaster comparativa"],
  ["mejores-nas-asustor-gama-completa", "Gama NAS Asustor (Drivestor, Nimbustor, Lockerstor): Comparativa", "mejores nas asustor comparativa"],
  ["mejores-discos-seagate-exos-vs-ironwolf-pro-en-nas", "Seagate Exos Enterprise vs IronWolf Pro en NAS Doméstico: Ruido y Precio", "seagate exos vs ironwolf pro nas"],
  ["mejores-discos-wd-ultrastar-vs-wd-red-pro-en-nas", "WD Ultrastar DC vs WD Red Pro para NAS y Torres Externas: Comparativa", "wd ultrastar vs wd red pro"],
  ["mejores-kits-nas-con-discos-incluidos", "Mejores Kits de NAS con Discos Duros Incluidos Listos para Enchufar", "mejores kits nas con discos incluidos"],
  ["mejores-adaptadores-usb-a-2-5gbe-para-nas-y-laptop", "Mejores Adaptadores USB-C a Ethernet 2.5GbE para Transferir Rápido al NAS", "adaptadores usb c 2.5gbe nas"],
  ["mejores-nas-de-1-bahia-valen-la-pena", "Mejores NAS de 1 Bahía (Synology DS124 / BeeStation): ¿Conviene o Mejor 2 Bahías?", "mejores nas 1 bahia valen la pena"],
  ["mejores-nas-6-y-8-bahias-para-estudios", "Mejores Servidores NAS de 6 y 8 Bahías para Productoras y Agencias", "mejores nas 6 8 bahias estudios"],
  ["mejores-discos-externos-para-respaldo-de-correo-y-documentos", "Mejores Discos Externos Compactos para Respaldar Facturas, Correos y PDF", "discos externos respaldo facturas documentos"],
  ["mejores-modulos-ram-compatibles-para-ampliar-nas", "Mejores Módulos RAM Compatibles para Ampliar NAS Synology, QNAP y UGREEN", "ram compatible ampliar nas synology qnap"],
  ["mejores-discos-externos-anti-ransomware-inmutables", "Mejores Soluciones de Almacenamiento Externo y NAS Inmutable Frente a Ransomware", "almacenamiento externo nas anti ransomware"],
  ["mejores-discos-duros-para-nas-de-bajo-ruido-5400rpm", "Mejores Discos Duros CMR Silenciosos de 5.400 RPM para NAS en el Salón", "discos duros silenciosos 5400rpm nas"],
  ["mejores-discos-externos-para-archivar-fotos-google-takeout", "Mejores Discos Externos para Descargar y Guardar Google Takeout sin Pérdidas", "discos externos guardar google takeout"],
  ["mejores-discos-externos-para-respaldar-servidores-proxmox", "Mejores Discos y NAS para Backups de Máquinas Virtuales Proxmox PBS", "discos externos backups proxmox"],
  ["mejores-estuches-ignifugos-bolsa-para-ssd-y-hdd", "Mejores Bolsas Ignífugas Económicas para Proteger SSD Externos y Documentos", "bolsas ignifugas discos externos"],
  ["mejores-nas-portatiles-para-viajes-y-rodajes", "Mejores Mini NAS Portátiles NVMe para Viajes y Equipos de Rodaje", "mini nas portatiles nvme viajes"],
  ["mejores-herramientas-software-cifrado-discos-externos", "VeraCrypt vs BitLocker vs FileVault vs Cryptomator para Discos Externos", "veracrypt vs bitlocker vs filevault discos externos"],
  ["mejores-discos-externos-para-respaldo-fotografico-boda-doble", "Packs de 2 Discos Externos Recomendados para Redundancia Inmediata", "packs dos discos externos redundancia"],
  ["mejores-discos-duros-externos-de-10tb-para-backup-nas", "Mejores Discos Externos de 10 TB a 16 TB para Respaldo Externo de NAS", "discos externos 10tb 16tb backup nas"],
];
for (const [s, t, k] of NAS_LISTS) addItem("nas-y-backups", "transactional", s, t, k);

// NAS & Backups Informational (115 distinct guides)
const NAS_INFO = [
  ["que-es-la-regla-de-backup-3-2-1-y-como-aplicarla", "La Regla de Backup 3-2-1 (y 3-2-1-1-0) Explicada Paso a Paso con Discos Externos"],
  ["por-que-raid-no-es-una-copia-de-seguridad", "Por Qué RAID 1 o RAID 5 NO Es una Copia de Seguridad (y Qué Riesgos No Cubre)"],
  ["raid-0-vs-raid-1-vs-raid-5-vs-raid-10-vs-shr", "RAID 0 vs RAID 1 vs RAID 5 vs RAID 6 vs Synology SHR: Guía Visual de Capacidad"],
  ["como-configurar-un-nas-desde-cero-en-casa", "Cómo Configurar tu Primer Servidor NAS Doméstico Paso a Paso"],
  ["por-que-nunca-usar-discos-smr-en-un-raid-de-nas", "Por Qué Usar Discos SMR en un RAID de NAS Puede Destruir la Reconstrucción"],
  ["como-proteger-tus-backups-contra-ransomware", "Cómo Blindar tus Discos Externos y NAS Contra Ransomware (Air-Gap y Snapshots)"],
  ["que-son-los-snapshots-inmutables-btrfs-zfs-en-nas", "Snapshots Inmutables en Btrfs y ZFS: Tu Mejor Seguro Frente a Borrados y Virus"],
  ["como-hacer-backup-automatico-de-un-nas-a-un-disco-externo", "Cómo Programar Copias Automáticas de tu NAS a un Disco Duro Externo USB (Hyper Backup)"],
  ["como-acceder-a-tu-nas-desde-fuera-de-casa-de-forma-segura", "Acceso Remoto Seguro a tu NAS: Tailscale y WireGuard vs Abrir Puertos"],
  ["como-configurar-bitlocker-to-go-en-windows-11", "Cómo Cifrar un Disco Duro Externo con BitLocker To Go en Windows 11"],
  ["como-cifrar-un-disco-externo-en-mac-con-filevault-apfs", "Cómo Cifrar un Disco Externo con Contraseña Nativa APFS en macOS"],
  ["como-cifrar-un-disco-externo-con-veracrypt-multiplataforma", "Cómo Cifrar un Disco Externo con VeraCrypt para Abrirlo en Windows, Mac y Linux"],
  ["cifrado-de-volumen-completo-vs-contenedor-cifrado", "Cifrar Todo el Disco Externo vs Crear un Contenedor Cifrado: Qué Conviene Más"],
  ["que-pasa-si-olvidas-la-contrasena-de-un-disco-cifrado-aes", "¿Se Pueden Recuperar Datos si Olvidas la Contraseña de un Disco Cifrado AES-256?"],
  ["como-guardar-claves-de-recuperacion-bitlocker-seguro", "Dónde Guardar tu Clave de Recuperación de BitLocker para No Perder el Acceso"],
  ["backup-completo-vs-incremental-vs-diferencial", "Copia Completa vs Incremental vs Diferencial en Discos Externos: Diferencias Clave"],
  ["como-automatizar-copias-con-historial-de-archivos-windows", "Cómo Configurar el Historial de Archivos de Windows 11 con un Disco Externo"],
  ["como-hacer-una-imagen-completa-del-sistema-en-disco-externo", "Cómo Crear una Imagen Completa del Sistema Operativo en tu Disco Externo"],
  ["como-migrar-fotos-de-google-fotos-a-un-nas-con-immich", "Cómo Migrar tu Biblioteca de Google Fotos a un NAS Doméstico con Immich"],
  ["como-configurar-synology-photos-como-alternativa-a-icloud", "Cómo Configurar Synology Photos para Respaldar Automáticamente iPhone y Android"],
  ["cuanto-consume-un-servidor-nas-domestico-en-electricidad", "Consumo Eléctrico Real de un NAS de 2 y 4 Bahías al Año en Euros/Dólares"],
  ["como-conectar-un-sai-ups-por-usb-a-tu-nas", "Cómo Configurar el Apagado Automático de tu NAS ante Cortes de Luz con un SAI USB"],
  ["btrfs-vs-ext4-vs-zfs-en-servidores-nas", "Btrfs vs ext4 vs ZFS en Servidores NAS: Integridad de Datos y Requisitos de RAM"],
  ["cuanta-memoria-ram-necesita-un-nas-domestico", "Cuánta RAM Necesita un NAS para Backups, Plex, Fotos y Contenedores Docker"],
  ["cuando-vale-la-pena-anadir-cache-ssd-nvme-a-un-nas", "¿Cuándo Acelera de Verdad la Caché SSD NVMe en un NAS y Cuándo No Sirve?"],
  ["como-ampliar-la-capacidad-de-un-nas-sin-perder-datos", "Cómo Sustituir Discos de un NAS por Otros de Mayor Capacidad sin Perder Datos"],
  ["que-hacer-cuando-un-disco-del-nas-entra-en-estado-degradado", "Alarma en el NAS: Qué Hacer Paso a Paso Cuando un Disco Falla en RAID"],
  ["como-programar-pruebas-smart-y-data-scrubbing-en-nas", "Cómo Programar Pruebas S.M.A.R.T. y Data Scrubbing Mensual para Evitar Bit Rot"],
  ["diferencia-entre-red-1gbe-2-5gbe-y-10gbe-en-nas", "Velocidad Real de Transferencia en NAS: 1GbE (115 MB/s) vs 2.5GbE (280 MB/s) vs 10GbE"],
  ["como-usar-freefilesync-para-respaldos-en-disco-externo", "Cómo Automatizar Respaldos en Espejo a Disco Externo con FreeFileSync"],
  ["como-usar-veeam-agent-free-para-respaldar-pc-a-disco-externo", "Guía de Veeam Agent Free para Hacer Backups Profesionales de Windows a HDD Externo"],
  ["como-usar-borgbackup-o-restic-con-discos-externos", "Copias Deduplicadas y Cifradas con Restic/BorgBackup en Discos Externos"],
  ["como-sincronizar-tu-nas-con-la-nube-cifrada-rclone", "Cómo Subir una Copia Offsite Cifrada de tu NAS a la Nube con rclone o Cloud Sync"],
  ["donde-ubicar-un-servidor-nas-en-casa-temperatura-y-ruido", "Dónde Colocar un NAS en Casa para Minimizar Ruido, Polvo y Temperatura"],
  ["como-reducir-el-ruido-de-vibracion-de-un-nas-truco-velcro", "Trucos Reales para Silenciar Discos Ruidosos en un NAS (Gomas y Almohadillas)"],
  ["que-son-los-sensores-de-vibracion-rotacional-rv-en-discos-nas", "Por Qué los Discos de NAS Llevan Sensores de Vibración Rotacional (RV)"],
  ["diferencia-entre-nas-con-procesador-arm-y-x86-intel", "NAS con CPU ARM vs Intel/AMD x86: Qué Puedes Hacer (y Qué No) con Cada Uno"],
  ["como-respaldar-varios-ordenadores-windows-y-mac-en-un-nas", "Cómo Centralizar Copias de Windows y Mac (SMB/Time Machine) en el Mismo NAS"],
  ["como-verificar-que-tu-copia-de-seguridad-realmente-funciona", "Por Qué un Backup No Probado No Es un Backup: Cómo Testear Restauraciones"],
  ["estrategia-de-copias-de-seguridad-para-autonomos-y-freelancers", "Plan Práctico de Copias de Seguridad para Autónomos y Freelancers (Coste Bajo)"],
  ["como-compartir-archivos-grandes-con-clientes-desde-tu-nas", "Cómo Enviar Enlaces de Descarga con Contraseña y Caducidad desde tu NAS"],
  ["como-montar-un-nas-casero-con-un-pc-viejo-truenas-openmediavault", "NAS Comercial (Synology/UGREEN) vs NAS Casero con TrueNAS o OpenMediaVault"],
  ["como-activar-autenticacion-2fa-y-firewall-en-tu-nas", "Checklist de Ciberseguridad Imprescindible para Proteger tu NAS Doméstico"],
  ["errores-fatales-al-usar-un-solo-disco-externo-como-unica-copia", "Por Qué Mover Archivos a un Disco Externo (y Borrarlos del PC) NO Es un Backup"],
  ["como-respaldar-tu-biblioteca-de-icloud-drive-y-onedrive-en-local", "Cómo Mantener una Copia Local en Disco Externo de OneDrive, Dropbox y Google Drive"],
  ["que-es-el-air-gap-en-copias-de-seguridad-domesticas", "Backup Air-Gap (Desconectado): Cómo Aplicarlo en Casa con Dos Discos Externos"],
  ["como-cifrar-solo-una-carpeta-del-disco-externo-con-cryptomator", "Cómo Proteger Carpetas Sensibles en un Disco Externo con Cryptomator"],
  ["diferencia-entre-aes-128-y-aes-256-en-discos-externos", "Cifrado AES-128 vs AES-256 en Discos Externos: Seguridad Real y Rendimiento"],
  ["como-evitar-que-un-virus-cifre-tu-disco-externo-conectado", "Cómo Limitar Permisos de Escritura para Proteger Backups Frente a Malware"],
  ["como-calcular-el-espacio-util-en-un-nas-segun-raid", "Calculadora Mental de Capacidad Útil en NAS de 2, 4 y 6 Bahías con RAID 1/5/6"],
  ["como-conectar-un-nas-directo-al-pc-sin-router-10gbe", "Cómo Conectar un NAS Directamente a tu PC o Mac por Cable Ethernet (Conexión Directa)"],
  ["como-migrar-de-un-nas-synology-viejo-a-uno-nuevo", "Cómo Migrar Discos y Configuración de un NAS Antiguo a Uno Nuevo sin Perder Datos"],
  ["como-configurar-wake-on-lan-y-encendido-programado-en-nas", "Cómo Programar Encendido y Apagado Automático en tu NAS para Ahorrar Luz"],
  ["que-es-el-limite-de-carga-anual-workload-rate-en-discos-nas", "Qué Significa 180 TB/año vs 550 TB/año en Discos Duros para NAS"],
  ["se-pueden-mezclar-discos-de-distinto-tamano-en-un-nas", "¿Se Pueden Mezclar Discos de 4 TB y 8 TB en el Mismo NAS? RAID Estándar vs SHR"],
  ["se-pueden-mezclar-marcas-de-discos-wd-y-seagate-en-un-nas", "¿Es Bueno o Malo Mezclar Discos WD Red y Seagate IronWolf en el Mismo NAS?"],
  ["como-recuperar-datos-de-un-disco-de-nas-en-un-pc-linux", "Cómo Leer Discos Extraídos de un NAS Synology/QNAP desde Ubuntu si Muere el NAS"],
  ["que-es-el-protocolo-smb-vs-nfs-en-redes-domesticas", "SMB vs NFS para Conectar tu NAS en Windows, macOS y Linux: Cuál Rinde Mejor"],
  ["como-montar-carpetas-del-nas-como-unidad-de-red-windows-mac", "Cómo Mapear tu NAS como Unidad Local (Z:) en Windows y Finder en Mac"],
  ["como-hacer-backup-de-un-iphone-completo-en-disco-externo", "Cómo Guardar Copias Completas de iPhone en un Disco Externo (Sin Llenar el Mac/PC)"],
  ["como-hacer-backup-de-un-servidor-web-en-disco-externo-o-nas", "Automatizar Copias de Bases de Datos y Webs hacia un NAS Doméstico"],
  ["como-saber-si-necesitas-un-nas-de-2-o-4-bahias", "NAS de 2 Bahías vs 4 Bahías: Coste Real de Ampliación a 5 Años"],
  ["que-es-la-hibernacion-de-discos-en-un-nas-conviene-activarla", "Hibernación de Discos en NAS: ¿Alarga la Vida Útil o Provoca Más Desgaste?"],
  ["como-limpiar-un-servidor-nas-del-polvo-sin-desordenar-bahias", "Mantenimiento Anual de tu NAS: Limpieza de Ventiladores y Orden de Bahías"],
  ["como-proteger-un-disco-externo-de-copias-en-caso-de-incendio-o-robo", "Dónde Guardar tu Copia Offsite Física para Protegerla de Incendio o Robo"],
  ["diferencia-entre-sincronizacion-y-copia-de-seguridad", "Por Qué Sincronizar con Google Drive/Dropbox NO Sustituye a una Copia de Seguridad"],
  ["como-crear-un-plan-de-recuperacion-ante-desastres-en-casa", "Guía Práctica de Recuperación ante Desastres Digitales para Familias y Creativos"],
  ["como-activar-alertas-por-email-o-telegram-cuando-falla-un-disco-nas", "Cómo Recibir Alertas Inmediatas si un Disco de tu NAS Presenta Errores SMART"],
  ["que-es-ecc-ram-en-un-nas-y-cuando-es-necesaria", "Memoria RAM ECC en Servidores NAS: Qué Previene y Quién la Necesita"],
  ["como-usar-dos-nas-en-ubicaciones-distintas-replicacion", "Replicación Remota Entre Dos NAS en Casas Distintas (Tu Nube Privada Total)"],
  ["como-exportar-fotos-de-icloud-a-un-disco-externo-sin-perder-fechas", "Cómo Descargar Fotos de iCloud a un Disco Externo Conservando Metadatos EXIF"],
  ["como-exportar-correo-gmail-outlook-a-un-disco-externo", "Cómo Hacer una Copia de Seguridad Local de tu Correo Gmail y Outlook en Disco Externo"],
  ["cuanto-tarda-reconstruir-un-raid-5-con-discos-de-8tb-o-16tb", "Tiempos Reales de Reconstrucción RAID 5 con Discos de 4 TB, 8 TB y 16 TB"],
  ["por-que-raid-6-es-mas-seguro-que-raid-5-en-discos-grandes", "RAID 5 vs RAID 6 en Discos de 12 TB o Más: Probabilidad de Segundo Fallo"],
  ["como-usar-un-disco-externo-cifrado-en-entornos-corporativos-rgpd", "Cumplimiento RGPD/LOPD al Transportar Datos de Clientes en Discos Externos Cifrados"],
  ["que-es-el-cifrado-fip-140-3-en-discos-externos", "Certificación FIPS 140-2 / 140-3 en Discos Cifrados: Qué Significa Realmente"],
  ["como-destruir-fisicamente-un-disco-duro-averiado-con-datos-sensibles", "Cómo Destruir Datos de un Disco Duro Externo Roto Antes de Reciclarlo"],
  ["como-verificar-copias-de-seguridad-con-hash-md5-sha256", "Automatizar Verificación de Integridad en Backups con Hash SHA-256"],
  ["como-configurar-copias-versionadas-en-disco-externo", "Ventajas de las Copias Versionadas para Recuperar Archivos Modificados por Error"],
  ["como-usar-syncthing-entre-pc-movil-y-nas", "Syncthing en NAS y Discos Externos: Sincronización P2P Privada y Gratuita"],
  ["como-respaldar-proyectos-de-audio-y-video-sin-duplicar-archivos", "Estrategia de Copias Incrementales para Productoras con Terabytes de Metraje"],
  ["que-es-el-espejo-de-discos-en-windows-espacios-de-almacenamiento", "Cómo Usar Espacios de Almacenamiento de Windows con Dos Discos Externos"],
  ["como-automatizar-backup-al-conectar-disco-externo-windows-mac", "Cómo Lanzar una Copia Automática Nada Más Conectar tu Disco Externo USB"],
  ["como-gestionar-permisos-de-usuarios-en-un-nas-familiar", "Configuración de Carpetas Privadas y Compartidas en un NAS Familiar"],
  ["por-que-el-nas-hace-ruido-de-noche-indexacion-y-scrubbing", "Por Qué tu NAS Trabaja de Madrugada (Indexación, Snapshots y Scrubbing)"],
  ["como-conectar-un-nas-por-agregacion-de-enlaces-lacp", "Link Aggregation (LACP) y SMB Multichannel en NAS: Cómo Duplicar Velocidad"],
  ["que-es-smb-multichannel-y-como-activarlo-en-nas", "Cómo Activar SMB Multichannel para Alcanzar 220 MB/s con Dos Cables Gigabit"],
  ["como-elegir-cable-ethernet-cat6-o-cat6a-para-tu-nas", "Cable Ethernet Cat5e vs Cat6 vs Cat6a para NAS 2.5GbE y 10GbE"],
  ["como-hacer-copia-de-seguridad-de-contenedores-docker-en-nas", "Cómo Respaldar Volúmenes Docker y Configuraciones de tu NAS a Disco Externo"],
  ["como-usar-un-disco-externo-para-copias-de-seguridad-de-fotografia-raw", "Archivo Maestro + Copia de Trabajo: Doble Disco para Fotógrafos"],
  ["diferencia-entre-backup-en-frio-y-backup-en-caliente", "Backup en Frío vs Backup en Caliente: Cómo Combinar Ambos con Discos Externos"],
  ["cuanto-tiempo-guardar-versiones-antiguas-en-backups", "Política de Retención GFS (Diaria, Semanal, Mensual) en Backups Domésticos"],
  ["como-respaldar-partidas-de-pc-y-configuraciones-en-disco-externo", "Cómo Automatizar el Respaldo de Partidas Guardadas de PC con Ludusavi a Disco Externo"],
  ["como-configurar-un-nas-como-servidor-de-musica-y-peliculas-offline", "Cómo Usar tu NAS con Plex, Jellyfin y Navidrome para Streaming Local Sin Internet"],
  ["por-que-no-debes-comprar-dos-discos-del-mismo-lote-para-raid", "El Mito y Realidad de Comprar Discos de Distinto Lote para tu NAS RAID"],
  ["como-testear-un-disco-de-nas-nuevo-con-badblocks-antes-de-instalarlo", "Prueba Previa de Estrés en Discos Nuevos de NAS para Descartar Fallos Tempranos"],
  ["como-recuperar-archivos-eliminados-de-la-papelera-de-reciclaje-del-nas", "Cómo Activar y Configurar la Papelera de Reciclaje de Red en Synology y QNAP"],
  ["que-es-la-deduplicacion-y-compresion-en-backups-de-nas", "Compresión y Deduplicación en Copias de Seguridad: Cómo Ahorrar Hasta 50% de Espacio"],
  ["como-proteger-el-acceso-fisico-a-tu-nas-y-discos-de-backup", "Seguridad Física del Almacenamiento: Cifrado de Carpetas Compartidas ante Robo"],
  ["como-cifrar-carpetas-compartidas-en-synology-y-qnap", "Cómo Activar Cifrado de Volúmenes y Carpetas Compartidas en tu NAS"],
  ["como-respaldar-documentos-fiscales-y-escrituras-en-disco-externo", "Guía para Digitalizar y Archivar Documentos Legales en Disco Externo Cifrado"],
  ["como-hacer-copia-de-seguridad-de-notas-obsidian-notion-en-local", "Cómo Respaldar tu Segundo Cerebro (Obsidian, Notion) Automáticamente en Disco Externo"],
  ["como-evitar-corrupcion-de-archivos-al-subir-grandes-carpetas-al-nas", "Transferencias Grandes al NAS sin Errores: SMB vs FTP vs rsync"],
  ["que-es-el-espejo-en-tiempo-real-vs-copia-programada", "Espejo en Tiempo Real vs Copia Nocturna: Por Qué un Error Se Replica al Instante"],
  ["como-configurar-cuotas-de-espacio-para-time-machine-en-nas", "Cómo Limitar el Espacio de Time Machine en tu NAS para que No Llene el Volumen"],
  ["como-usar-un-disco-externo-usb-conectado-al-nas-como-volumen-extra", "Usar Discos Externos Conectados al Puerto USB del NAS para Copias y Descargas"],
  ["como-saber-si-un-nas-soporta-discos-de-20tb-o-24tb", "Compatibilidad de Discos de 20 TB y 24 TB en NAS Antiguos y Modernos"],
  ["como-migrar-copias-de-un-disco-externo-a-un-nas-nuevo", "Cómo Volcar Varios Discos Externos Dispersos en un Solo NAS Organizado"],
  ["que-es-el-error-de-paridad-en-un-raid-y-como-se-corrige", "Errores de Paridad en RAID 5/SHR: Cómo los Detecta y Corrige el Data Scrubbing"],
  ["como-elegir-la-capacidad-de-un-sai-va-para-tu-nas", "Cuántos VA Necesita un SAI para Mantener Encendido tu NAS y Router 15 Minutos"],
  ["como-hacer-copias-de-seguridad-en-linux-con-timeshift-y-disco-externo", "Copias del Sistema Linux con Timeshift y Datos Personales en Disco Externo"],
  ["como-organizar-copias-de-seguridad-entre-dos-socios-o-familiares", "Backup Mutuo Cifrado: Intercambiar un Disco Externo o NAS con un Familiar"],
  ["como-revisar-el-registro-de-accesos-en-tu-servidor-nas", "Auditoría Básica de Accesos y Bloqueo Automático de IP en tu NAS"],
  ["como-restaurar-un-backup-completo-de-windows-desde-disco-externo", "Cómo Restaurar tu Ordenador Completo desde una Copia en Disco Externo Paso a Paso"],
  ["cuanto-cuesta-mantener-un-sistema-de-backup-3-2-1-en-casa", "Presupuesto Real de un Sistema de Respaldo 3-2-1 Doméstico (De 150 € a 800 €)"],
];
for (const [s, t] of NAS_INFO) addItem("nas-y-backups", "informational", s, t, s.replace(/-/g, " "));

// 7. FORMATEO, ARCHIVOS Y SOLUCIÓN DE ERRORES (target: 75 trans, 150 info)
const FORMATEO_TRANS = [
  ["mejores-programas-recuperar-datos-disco-duro-externo", "Mejores Programas para Recuperar Datos de un Disco Duro Externo (Gratis y Pro)"],
  ["mejores-programas-formatear-discos-grandes-fat32-exfat", "Mejores Herramientas para Formatear Discos Grandes en FAT32, exFAT y NTFS"],
  ["mejores-programas-clonar-discos-duros-y-ssd-externos", "Mejores Programas para Clonar Discos Duros y SSD Externos sin Errores"],
  ["mejores-programas-medir-salud-smart-y-sectores-disco", "Mejores Programas para Comprobar la Salud S.M.A.R.T. y Temperatura de Discos"],
  ["mejores-programas-benchmark-velocidad-ssd-y-hdd", "Mejores Programas de Benchmark para Medir Velocidad Real de SSD y HDD Externos"],
  ["mejores-programas-leer-discos-ntfs-en-mac", "Mejores Programas para Leer y Escribir en Discos NTFS desde macOS"],
  ["mejores-programas-leer-discos-apfs-hfs-en-windows", "Mejores Programas para Abrir Discos Formateados en Mac (APFS/HFS+) desde Windows"],
  ["mejores-programas-gestionar-particiones-disco-externo", "Mejores Gestores de Particiones para Discos Externos sin Perder Datos"],
  ["mejores-programas-sincronizar-carpetas-con-disco-externo", "Mejores Programas para Sincronizar Carpetas Automáticamente con Discos Externos"],
  ["mejores-programas-buscar-archivos-duplicados-en-disco-externo", "Mejores Programas para Eliminar Archivos y Fotos Duplicadas en Discos Externos"],
  ["mejores-programas-cifrar-discos-duros-externos", "Mejores Programas Gratuitos y Profesionales para Cifrar Discos Externos"],
  ["mejores-programas-borrado-seguro-discos-externos", "Mejores Herramientas de Borrado Seguro Definitivo para SSD y HDD Externos"],
  ["mejores-pendrives-usb-c-256gb-y-512gb-rapidos", "Mejores Pendrives USB-C de 256 GB y 512 GB de Alta Velocidad"],
  ["mejores-pendrives-1tb-calidad-precio-usb-3-2", "Mejores Pendrives de 1 TB Rápidos y Fiables (Sin Falsificaciones)"],
  ["mejores-pendrives-duales-usb-c-y-usb-a-para-movil-pc", "Mejores Memorias USB Duales (USB-C + USB-A) para Móvil, Mac y PC"],
  ["mejores-pendrives-para-instalar-windows-y-rescate", "Mejores Pendrives Rápidos para Crear USB Booteables de Windows y Rescate"],
  ["mejores-pendrives-resistentes-agua-y-golpes", "Mejores Memorias USB Metálicas Resistentes al Agua, Golpes y Llavero"],
  ["mejores-discos-externos-de-reemplazo-urgente-rescate", "Mejores Discos Externos Fiables para Volcar y Rescatar Datos de un Disco Dañado"],
  ["mejores-tarjetas-sd-uhs-ii-v60-v90-para-video-4k", "Mejores Tarjetas SD UHS-II V60 y V90 para Vídeo 4K y Transferencia a SSD"],
  ["mejores-lectores-tarjetas-sd-y-cfexpress-usb-c", "Mejores Lectores de Tarjetas SD UHS-II y CFexpress USB-C 10 Gbps"],
  ["mejores-kits-herramientas-reparacion-carcasas-discos", "Mejores Kits de Destornilladores de Precisión para Abrir Carcasas y Portátiles"],
  ["mejores-cables-de-diagnostico-usb-para-discos-externos", "Mejores Cables y Probadores USB-C para Diagnosticar Discos que No Encienden"],
  ["mejores-discos-externos-plug-and-play-sin-formatear", "Mejores Discos Externos Plug & Play Listos para Mac, Windows y Android"],
  ["mejores-pendrives-sandisk-extreme-pro-vs-kingston-datatraveler-max", "SanDisk Extreme Pro vs Kingston DataTraveler Max: Duelo de Pendrives SSD"],
  ["mejores-pendrives-samsung-bar-plus-vs-fit-plus", "Samsung BAR Plus vs FIT Plus vs Type-C: Comparativa de Memorias USB"],
  ["mejores-pendrives-corsair-flash-voyager-gtx", "Corsair Flash Voyager GTX y EX100U: Análisis de Velocidad Tipo SSD"],
  ["mejores-pendrives-lexar-jumpdrive-p30-y-m900", "Lexar JumpDrive P30 vs M900: Comparativa de Pendrives de Alto Rendimiento"],
  ["mejores-pendrives-transcend-jetflash-930c", "Transcend JetFlash 930C Dual USB-C/A: Análisis de Velocidad Real"],
  ["mejores-discos-externos-compatibles-con-android-otg", "Mejores Unidades Externas de Bajo Consumo para Conectar Directo a Android OTG"],
  ["mejores-discos-externos-compatibles-con-chromebook-y-linux", "Mejores Discos Externos 100% Compatibles con ChromeOS y Distribuciones Linux"],
  ["mejores-programas-detectar-sectores-danados-windows-mac", "Mejores Utilidades para Detectar y Aislar Sectores Defectuosos en Discos"],
  ["mejores-programas-ver-que-ocupa-espacio-en-disco-externo", "Mejores Analizadores Visuales de Espacio en Disco (WizTree, DaisyDisk, TreeSize)"],
  ["mejores-programas-catalogar-archivos-discos-externos", "Mejores Programas Catalogadores para Indexar tus Discos Externos Offline"],
  ["mejores-servicios-recuperacion-datos-laboratorio-camara-limpia", "Cuándo Contratar un Laboratorio de Recuperación de Datos y Qué Evaluar"],
  ["mejores-discos-externos-para-estudiantes-sin-complicaciones", "Mejores Discos Externos Sencillos y Duraderos para Universidad y Trabajos"],
  ["mejores-pendrives-para-car-audio-y-coche", "Mejores Pendrives Mini (Perfil Bajo) para Música en Coche y Android Auto"],
  ["mejores-pendrives-para-smart-tv-reproducir-4k", "Mejores Memorias USB Rápidas para Reproducir Películas 4K en Smart TV"],
  ["mejores-tarjetas-microsd-256gb-512gb-1tb-calidad-precio", "Mejores Tarjetas microSD de 256 GB, 512 GB y 1 TB Calidad-Precio"],
  ["mejores-discos-externos-para-respaldar-windows-antes-formatear", "Mejores Discos Externos Económicos para Respaldar tu PC Antes de Formatear"],
  ["mejores-discos-externos-para-transferir-datos-de-pc-viejo-a-nuevo", "Mejores SSD Externos Rápidos para Migrar Datos de un Ordenador Viejo a Uno Nuevo"],
  ["mejores-hubs-usb-c-con-puerto-datos-10gbps-reales", "Mejores Hubs USB-C con Puertos de Datos de 10 Gbps Reales para Discos"],
  ["mejores-adaptadores-otg-usb-c-para-conectar-pendrives-y-discos", "Mejores Adaptadores OTG USB-C a USB-A para Conectar Discos al Móvil"],
  ["mejores-discos-externos-baratos-1tb-vs-pendrive-1tb", "Disco Externo 1 TB vs Pendrive 1 TB: Comparativa de Modelos y Fiabilidad"],
  ["mejores-memorias-usb-64gb-y-128gb-pack-ahorro", "Mejores Packs de Memorias USB 3.2 de 64 GB y 128 GB para Oficina y Clases"],
  ["mejores-discos-externos-con-indicador-led-actividad", "Mejores Discos Externos con LED de Actividad Claro para Expulsión Segura"],
  ["mejores-sopladores-aire-comprimido-limpiar-puertos-usb", "Mejores Sopladores Eléctricos para Limpiar Puertos USB-C, Carcasas y NAS"],
  ["mejores-regletas-con-proteccion-sobretension-para-discos", "Mejores Regletas con Protección Contra Sobretensiones para Discos de Sobremesa"],
  ["mejores-etiquetas-identificacion-para-cables-y-discos", "Mejores Etiquetas y Bridas Reutilizables para Organizar Cables de Discos Externos"],
  ["mejores-discos-externos-para-guardar-copias-de-fotos-del-celular", "Mejores Discos Externos Fáciles para Vaciar la Memoria del Teléfono Móvil"],
  ["mejores-lectores-usb-de-tarjetas-para-vaciar-camaras-rapido", "Mejores Lectores Múltiples SD/microSD USB-C para Flujos Fotográficos Rápidos"],
  ["mejores-discos-externos-compatibles-con-ipad-usb-c", "Mejores SSD y Pendrives USB-C Compatibles Directamente con iPad Air e iPad Pro"],
  ["mejores-discos-externos-para-maquinas-cnc-e-impresoras-3d", "Mejores Memorias USB y Tarjetas Fiables para Impresoras 3D y Equipos CNC"],
  ["mejores-discos-externos-para-guardar-grabaciones-de-dron", "Mejores Discos Portátiles Resistentes para Descargar Tarjetas de Drones"],
  ["mejores-pendrives-con-conector-retractil-vs-tapa", "Pendrives Retráctiles vs Metálicos de Una Pieza: Mejores Modelos Duraderos"],
  ["mejores-discos-externos-para-personas-mayores-facil-uso", "Mejores Discos Externos Sencillos y Sin Configuraciones para Usuarios Básicos"],
  ["mejores-programas-reparar-sectores-y-particiones-perdidas", "TestDisk, PhotoRec, Recuva y EaseUS: Comparativa Real de Recuperación"],
  ["mejores-programas-monitoreo-temperatura-discos-en-bandeja", "HWiNFO, CrystalDiskInfo y DriveDx: Mejores Monitores de Salud de Discos"],
  ["mejores-programas-copia-rapida-archivos-grandes-teracopy", "TeraCopy vs FastCopy vs Ultracopier: Mejores Aceleradores de Copia en Windows"],
  ["mejores-discos-externos-compatibles-con-router-fritzbox-asus", "Mejores Discos Externos de Bajo Consumo para Routers Asus y FRITZ!Box"],
  ["mejores-discos-externos-compatibles-con-tv-box-xiaomi-fire-tv", "Mejores Memorias y Discos Externos para Fire TV Stick y Xiaomi TV Box"],
  ["mejores-discos-externos-con-cable-largo-incluido", "Mejores Discos Externos y Cables Largos Certificados para PC Bajo Mesa"],
  ["mejores-pendrives-usb-3-2-para-musica-rekordbox-dj", "Mejores Pendrives Ultrarrápidos Verificados para Pioneer CDJ y Rekordbox"],
  ["mejores-pendrives-para-bootear-ventoy-y-herramientas-tecnicas", "Mejores Pendrives SSD para Llevar Ventoy con Múltiples ISO de Rescate"],
  ["mejores-discos-externos-para-actualizar-mapas-gps-coche", "Mejores Memorias USB 32 GB / 64 GB en FAT32 para Actualizar Navegadores de Coche"],
  ["mejores-tarjetas-cfexpress-tipo-b-y-tipo-a", "Mejores Tarjetas CFexpress Tipo B y Tipo A para Cámaras de Cine y Fotos"],
  ["mejores-soportes-verticales-para-discos-externos-escritorio", "Mejores Soportes y Organizadores de Escritorio para Discos Externos y Portátiles"],
  ["mejores-cables-usb-c-a-lightning-otg-para-iphone-antiguo", "Mejores Adaptadores Lightning a USB 3 con Carga para Conectar Discos a iPhone 14/13"],
  ["mejores-discos-externos-para-respaldar-colecciones-de-vinilos-digitalizados", "Mejores Discos Externos Fiables para Archivos WAV y Digitalizaciones de Audio"],
  ["mejores-discos-externos-para-guardar-clases-grabadas-y-cursos", "Mejores Discos Externos Económicos para Guardar Cursos, Zoom y Clases en Vídeo"],
  ["mejores-discos-externos-para-edicion-de-fotos-en-tablet-android", "Mejores SSD Externos USB-C para Editar Fotos en Samsung Galaxy Tab S9/S10"],
  ["mejores-discos-externos-de-bolsillo-para-comerciales-y-consultores", "Mejores SSD Portátiles Elegantes y Cifrados para Consultores y Viajes de Negocio"],
  ["mejores-discos-externos-para-migrar-de-windows-a-mac", "Mejores Discos Externos en exFAT para Migrar Archivos de PC Windows a Mac"],
  ["mejores-discos-externos-para-migrar-de-mac-a-windows", "Mejores Discos Externos para Pasar Toda tu Información de Mac a Windows 11"],
  ["mejores-baterias-externas-powerbank-para-alimentar-hub-y-discos", "Mejores Power Banks con Salida USB-C PD para Alimentar Hubs y Discos en Campo"],
];
for (const [s, t] of FORMATEO_TRANS) addItem("formateo-y-soluciones", "transactional", s, t, s.replace(/-/g, " "));

// Formateo y Soluciones Informational (150 distinct deep troubleshooting & formatting guides)
const FORMATEO_INFO = [
  ["exfat-vs-ntfs-vs-apfs-vs-fat32-comparativa-completa", "exFAT vs NTFS vs APFS vs FAT32: Qué Sistema de Archivos Elegir en tu Disco Externo"],
  ["como-formatear-disco-externo-en-exfat-windows-11", "Cómo Formatear un Disco Duro Externo en exFAT desde Windows 11 sin Errores"],
  ["como-formatear-disco-externo-en-ntfs-windows", "Cómo Formatear un Disco Duro Externo en NTFS Paso a Paso"],
  ["como-convertir-fat32-a-ntfs-sin-perder-datos", "Cómo Convertir un Disco Externo de FAT32 a NTFS sin Borrar Archivos (Comando convert)"],
  ["por-que-fat32-no-deja-copiar-archivos-de-mas-de-4gb", "Error 'El Archivo Es Demasiado Grande para el Sistema de Archivos' (Límite 4 GB FAT32)"],
  ["como-formatear-disco-de-mas-de-32gb-en-fat32", "Cómo Formatear un Disco o USB de 64 GB, 128 GB o 1 TB en FAT32 en Windows"],
  ["disco-externo-aparece-como-no-inicializado-en-windows", "Disco Externo 'Desconocido / No Inicializado': Cómo Solucionarlo sin Perder Datos"],
  ["gpt-vs-mbr-al-inicializar-un-disco-externo-nuevo", "GPT vs MBR al Inicializar un Disco Duro Externo Nuevo: Cuál Elegir"],
  ["como-asignar-o-cambiar-letra-de-unidad-disco-externo", "Cómo Asignar o Cambiar la Letra de Unidad a un Disco Externo en Windows"],
  ["disco-externo-aparece-como-espacio-no-asignado", "Disco Externo Aparece como 'Espacio No Asignado' (Negro): Recuperación y Solución"],
  ["como-reparar-un-disco-externo-con-chkdsk-sin-danarlo", "Cómo Usar CHKDSK (/f /r) en un Disco Externo y Cuándo NO Ejecutarlo"],
  ["error-de-comprobacion-de-redundancia-ciclica-crc-disco-externo", "Error de Datos (Comprobación de Redundancia Cíclica / CRC) en Disco Externo: Solución"],
  ["error-de-dispositivo-de-e-s-en-disco-duro-externo", "Cómo Solucionar 'No Se Puede Realizar la Solicitud por un Error de Dispositivo de E/S'"],
  ["error-el-parametro-no-es-correcto-disco-externo", "Solución al Error 'El Parámetro No Es Correcto' al Abrir tu Disco Duro Externo"],
  ["error-la-estructura-del-disco-esta-danada-y-es-ilegible", "Error 'La Estructura del Disco Está Dañada y Es Ilegible': Pasos Seguros"],
  ["error-ubicacion-no-disponible-acceso-denegado-disco-externo", "Cómo Tomar Posesión y Arreglar 'Ubicación No Disponible / Acceso Denegado'"],
  ["como-quitar-proteccion-contra-escritura-de-disco-externo", "Cómo Quitar 'El Disco Está Protegido Contra Escritura' en Windows y Mac"],
  ["como-usar-diskpart-clean-en-disco-externo-con-cuidado", "Cómo Limpiar Particiones Rebeldes de un Disco Externo con Diskpart (Sin Equivocarte de Disco)"],
  ["disco-externo-pita-o-hace-clic-causas-y-que-hacer", "Por Qué tu Disco Duro Externo Pita o Hace Clic-Clic (Cabezal Atascado vs Falta de Energía)"],
  ["disco-externo-enciende-luz-pero-no-gira", "El Disco Duro Externo Enciende la Luz LED pero No Gira ni Aparece: Diagnóstico"],
  ["disco-externo-aparece-en-administrador-dispositivos-pero-no-en-equipo", "Aparece en Administrador de Dispositivos pero No en Este Equipo: Solución Rápida"],
  ["como-reinstalar-controladores-usb-en-windows-11", "Cómo Reinstalar Controladores USB en Windows 11 Cuando No Detecta Discos Externos"],
  ["windows-no-deja-expulsar-disco-externo-esta-en-uso", "Error 'Este Dispositivo Está Actualmente en Uso' al Expulsar Disco Externo: 6 Soluciones"],
  ["como-ver-que-programa-bloquea-la-expulsion-del-disco-externo", "Cómo Detectar Qué Proceso Bloquea la Expulsión Segura de tu Disco Externo"],
  ["disco-externo-en-solo-lectura-en-macos-causas-y-solucion", "Disco Externo en Solo Lectura en Mac (NTFS, Permisos o Errores de Volumen)"],
  ["disco-externo-no-aparece-en-finder-ni-escritorio-mac", "Disco Externo No Aparece en el Escritorio de Mac pero Sí en Utilidad de Discos"],
  ["como-montar-forzosamente-un-disco-externo-en-macos-terminal", "Cómo Montar y Reparar un Disco Externo Rebelde desde el Terminal de macOS (diskutil)"],
  ["error-com-apple-diskmanagement-disenter-en-mac", "Solución al Error com.apple.DiskManagement.disenter al Montar Disco en Mac"],
  ["como-formatear-un-disco-externo-en-linux-ext4-exfat", "Cómo Formatear y Montar un Disco Externo en Ubuntu/Linux con GParted y Terminal"],
  ["por-que-los-archivos-copiados-en-mac-crean-archivos-punto-guion-bajo", "Por Qué Aparecen Archivos Ocultos ._ y .DS_Store al Usar un Disco en Mac y Windows"],
  ["como-eliminar-virus-de-accesos-directos-en-disco-externo", "Cómo Eliminar el Virus de Accesos Directos y Recuperar Carpetas Ocultas (attrib)"],
  ["como-escanear-un-disco-externo-en-busca-de-malware-antes-de-abrirlo", "Cómo Analizar un Disco Externo Desconocido en Busca de Virus de Forma Segura"],
  ["formato-rapido-vs-formato-completo-en-disco-externo", "Formato Rápido vs Formato Completo (Lento): Qué Hace Cada Uno y Cuándo Usarlo"],
  ["cuanto-tarda-un-formato-completo-en-1tb-2tb-4tb", "Cuánto Tiempo Tarda un Formateo Completo en Discos de 1 TB, 2 TB y 4 TB"],
  ["se-pueden-recuperar-archivos-despues-de-un-formato-rapido", "¿Se Pueden Recuperar Archivos Tras un Formateo Rápido Accidental? Pasos Clave"],
  ["por-que-nunca-debes-guardar-archivos-recuperados-en-el-mismo-disco", "Regla de Oro de Recuperación: Por Qué Nunca Guardar Datos Rescatados en el Mismo Disco"],
  ["como-recuperar-particion-borrada-con-testdisk-paso-a-paso", "Guía Paso a Paso para Recuperar una Partición Perdida o RAW con TestDisk"],
  ["como-recuperar-fotos-borradas-de-un-disco-externo-con-photorec", "Cómo Recuperar Fotos y Documentos Borrados de un Disco Externo con PhotoRec"],
  ["error-codigo-43-dispositivo-usb-desconocido-disco-externo", "Solución al Error Código 43 'No Se Reconoció el Dispositivo USB' en Discos Externos"],
  ["error-codigo-10-este-dispositivo-no-puede-iniciar-disco-externo", "Cómo Reparar el Error Código 10 de Controlador en un Disco Duro Externo"],
  ["disco-externo-va-muy-lento-a-30-mbs-en-puerto-usb-3-0", "Por Qué tu Disco Externo USB 3.0 Copia Solo a 30–40 MB/s (Modo USB 2.0)"],
  ["como-desactivar-suspension-selectiva-usb-en-windows-11", "Cómo Desactivar la Suspensión Selectiva USB en Windows 11 para Evitar Cortes"],
  ["transferencia-se-congela-en-99-por-ciento-windows", "Por Qué la Copia de Archivos al Disco Externo Se Queda Congelada al 99%"],
  ["como-reanudar-una-copia-de-archivos-interrumpida-sin-empezar-de-cero", "Cómo Reanudar Copias Enormes Interrumpidas sin Repetir Archivos Ya Copiados"],
  ["error-nombre-de-archivo-demasiado-largo-al-copiar-a-disco-externo", "Solución al Error 'Ruta o Nombre de Archivo Demasiado Largo' al Copiar en Windows"],
  ["error-0x8007045d-al-copiar-archivos-a-disco-externo", "Cómo Solucionar el Error 0x8007045D (Error de E/S) al Copiar en Windows"],
  ["error-0x80070079-tiempo-de-espera-del-semaforo-disco-externo", "Solución al Error 0x80070079 'Expiró el Tiempo de Espera del Semáforo' en USB"],
  ["error-36-en-mac-al-copiar-archivos-a-disco-externo", "Cómo Solucionar el Error -36 de Finder (dot_clean) al Copiar a un Disco Externo"],
  ["error-50-en-mac-al-copiar-archivos-a-disco-externo", "Cómo Arreglar el Error -50 en macOS al Transferir Archivos a un Disco USB"],
  ["error-100093-y-8060-en-finder-con-disco-externo", "Solución a los Errores -8060 y -100093 de Finder en Discos Externos Mac"],
  ["como-quitar-permisos-de-windows-en-disco-externo-usado-en-otro-pc", "Cómo Eliminar Restricciones de Permisos NTFS al Conectar tu Disco en Otro PC"],
  ["por-que-desaparece-espacio-libre-en-mi-disco-externo-papelera", "Por Qué tu Disco Externo Sigue Lleno Después de Borrar Archivos (Papelera Oculta .Trashes)"],
  ["como-vaciar-la-papelera-oculta-de-un-disco-externo-en-mac-y-pc", "Cómo Vaciar $RECYCLE.BIN y .Trashes para Recuperar Espacio en tu Disco Externo"],
  ["que-son-las-carpetas-system-volume-information-y-found-000", "Qué Son System Volume Information y FOUND.000 en tu Disco Externo (¿Se Pueden Borrar?)"],
  ["como-comprobar-errores-de-disco-en-windows-sin-comandos", "Cómo Comprobar y Reparar Errores del Sistema de Archivos desde Propiedades de Windows"],
  ["diferencia-entre-ext4-y-exfat-para-discos-externos", "ext4 vs exFAT en Discos Externos: Permisos, Velocidad y Compatibilidad"],
  ["como-dar-formato-de-bajo-nivel-low-level-format-cuando-sirve", "Qué Es Realmente el Formateo de Bajo Nivel Hoy y Cuándo Conviene Aplicarlo"],
  ["como-desbloquear-un-disco-externo-wd-my-passport-sin-recordar-clave", "Cómo Restablecer de Fábrica un WD My Passport Bloqueado (Borrado Seguro)"],
  ["como-activar-o-desactivar-la-indexacion-de-busqueda-en-disco-externo", "Desactivar Indexación de Windows Search en Discos Externos para Mejorar Rendimiento"],
  ["por-que-mi-disco-externo-congela-el-explorador-de-windows", "Por Qué Conectar un Disco Externo Dañado Congela Windows y Cómo Evitarlo"],
  ["como-copiar-archivos-de-un-disco-externo-que-congela-windows", "Cómo Rescatar Datos de un Disco Externo Inestable Usando ddrescue en Linux"],
  ["que-es-ddrescue-y-por-que-es-mejor-que-copiar-y-pegar", "Cómo Funciona GNU ddrescue para Clonar Discos Externos con Sectores Malos"],
  ["disco-externo-muestra-0-bytes-de-espacio-solucion", "Disco Externo Muestra 0 Bytes Usados y 0 Bytes Libres: Diagnóstico y Reparación"],
  ["como-reparar-tabla-de-particiones-corrupta-sin-formatear", "Cómo Reconstruir la Tabla de Particiones GPT/MBR Dañada sin Perder tus Carpetas"],
  ["diferencia-entre-particion-primaria-y-logica-en-discos-externos", "Partición Primaria vs Extendida/Lógica en Discos Externos Antiguos"],
  ["como-redimensionar-una-particion-de-disco-externo-sin-borrar", "Cómo Reducir o Ampliar una Partición en tu Disco Externo sin Perder Datos"],
  ["como-convertir-mbr-a-gpt-en-un-disco-externo", "Cómo Pasar un Disco Externo de MBR a GPT (Paso a Paso en Windows y Mac)"],
  ["por-que-un-disco-externo-de-3tb-solo-muestra-2tb-en-windows", "Por Qué un Disco de 3 TB o 4 TB Solo Muestra 2 TB (Límite MBR Solucionado)"],
  ["como-solucionar-error-de-formato-en-pendrive-o-disco-en-smart-tv", "Mi Smart TV Dice 'Formato de Disco No Soportado': Solución en 2 Minutos"],
  ["por-que-mi-disco-externo-no-reproduce-peliculas-mkv-en-la-tv", "Códecs de Vídeo vs Formato de Disco: Por Qué la TV Ve el Disco pero No el Archivo"],
  ["como-conectar-disco-externo-en-iphone-con-app-archivos", "Cómo Navegar, Copiar y Expulsar un Disco Externo desde la App Archivos en iPhone/iPad"],
  ["por-que-no-aparece-mi-disco-externo-en-iphone-o-ipad", "Mi iPhone o iPad No Reconoce el Disco Externo USB-C: 5 Causas Reales"],
  ["como-formatear-disco-externo-desde-un-movil-android", "Cómo Formatear y Gestionar un Disco o Pendrive USB-C desde Android"],
  ["por-que-android-pide-formatear-mi-disco-externo-ntfs", "Por Qué Android Pide Formatear un Disco NTFS (Usa exFAT para Evitar Borrados)"],
  ["como-quitar-atributos-oculto-y-sistema-de-carpetas-usb", "Cómo Mostrar Carpetas Desaparecidas en un Disco Externo (Comando attrib -h -s -r)"],
  ["que-significa-el-estado-salud-en-riesgo-amarillo-crystaldiskinfo", "Qué Hacer Cuando CrystalDiskInfo Marca tu Disco Externo en 'Riesgo' (Amarillo)"],
  ["que-significa-estado-malo-rojo-en-crystaldiskinfo", "Disco Externo en Estado 'Malo' (Rojo) en SMART: Protocolo de Rescate Inmediato"],
  ["como-leer-los-atributos-smart-criticos-05-c5-c6-c7", "Los 5 Atributos S.M.A.R.T. Críticos (05, C5, C6, C7, B8) que Predicen la Muerte del Disco"],
  ["error-c7-ultradma-crc-en-disco-externo-cambia-el-cable", "Atributo SMART C7 (Errores CRC): Por Qué Casi Siempre Es Culpa del Cable USB"],
  ["como-hacer-copia-espejo-de-un-disco-externo-que-empieza-a-fallar", "Cómo Extraer Primero lo Más Importante de un Disco Externo que Empieza a Fallar"],
  ["es-verdad-el-truco-del-congelador-en-discos-duros-rotos", "Por Qué el 'Truco del Congelador' Destruye Definitivamente los Discos Duros Modernos"],
  ["por-que-no-debes-abrir-un-disco-duro-externo-en-casa", "Qué Pasa Si Abres la Tapa Metálica de un HDD Fuera de una Cámara Limpia"],
  ["diferencia-entre-fallo-logico-electronico-y-mecanico-en-disco", "Fallo Lógico vs Placa PCB vs Fallo Mecánico: Cómo Saber Qué Tiene tu Disco"],
  ["como-comprobar-si-el-puerto-usb-del-pc-entrega-suficiente-energia", "Cómo Verificar si el Puerto USB Frontal de tu PC Causa Cortes en el Disco Externo"],
  ["puertos-usb-traseros-vs-frontales-para-discos-externos", "Por Qué Conviene Conectar Discos Externos a los Puertos Traseros de la Placa Base"],
  ["como-usar-un-disco-externo-en-maquina-virtual-virtualbox-vmware", "Cómo Pasar (Passthrough) un Disco Externo USB a VirtualBox o VMware"],
  ["como-montar-un-disco-externo-en-wsl2-windows", "Cómo Acceder a un Disco Externo (Incluido ext4) desde WSL 2 en Windows 11"],
  ["como-crear-un-usb-o-ssd-externo-multiboot-con-ventoy", "Cómo Crear un SSD Externo Técnico con Ventoy para Arrancar Windows y Linux ISO"],
  ["como-comprobar-si-un-pendrive-o-disco-tiene-sectores-falsos-h2testw", "Cómo Usar H2testw y ValiDrive para Detectar Capacidad Falsa en Discos y USB"],
  ["como-asignar-siempre-la-misma-letra-a-tu-disco-externo-windows", "Cómo Fijar una Letra Permanente (ej. X:) a tu Disco Externo en Windows"],
  ["como-evitar-que-windows-cambie-la-letra-de-tu-disco-externo", "Por Qué Windows Cambia la Letra de tu Disco Externo y Rompe Programas/Lightroom"],
  ["como-cambiar-el-tamano-de-cluster-sin-equivocarte", "Tamaño de Clúster (4 KB, 64 KB, 128 KB, 1 MB): Impacto en Espacio y Velocidad"],
  ["que-tamano-de-unidad-de-asignacion-elegir-en-exfat-para-video", "Tamaño de Unidad de Asignación Óptimo en exFAT para Vídeo 4K vs Fotos"],
  ["por-que-los-archivos-ocupan-mas-en-disco-que-su-tamano-real", "Tamaño vs Tamaño en Disco: Cómo Afecta el Clúster de exFAT a Miles de Archivos Pequeños"],
  ["como-desactivar-la-compresion-ntfs-en-discos-externos-lentos", "Compresión NTFS en Discos Externos: Cuándo Ahorra Espacio y Cuándo Ralentiza"],
  ["como-reparar-un-disco-externo-que-se-desconecta-al-copiar-en-mac", "Solución Cuando tu Disco Externo Se Desconecta al Copiar Archivos Grandes en Mac"],
  ["como-quitar-el-candado-de-archivos-en-disco-externo-en-mac", "Cómo Quitar el Candado y Permisos Bloqueados en Carpetas de Disco Externo en Mac"],
  ["error-no-tienes-permiso-para-acceder-al-disco-externo-mac", "Cómo Solucionar 'No Tienes Permisos para Ver su Contenido' en Disco Externo Mac"],
  ["como-ignorar-la-propiedad-de-un-volumen-externo-en-macos", "La Casilla 'Ignorar la Propiedad en Este Volumen' en macOS: Para Qué Sirve"],
  ["como-activar-escritura-en-cache-en-windows-para-acelerar-copias", "Cuándo Activar 'Mejor Rendimiento' en Windows para Acelerar un Disco Externo"],
  ["por-que-windows-11-es-mas-lento-copiando-que-linux-en-algunos-usb", "Antivirus Defender y Escaneo en Tiempo Real: Cómo Afecta a Copias en Discos Externos"],
  ["como-excluir-un-disco-externo-de-copias-de-windows-defender-si-procede", "Optimizar Copias Masivas sin Desproteger tu Equipo Frente a Malware USB"],
  ["como-crear-un-archivo-de-comprobacion-sfv-o-sha256-para-proyectos", "Cómo Crear Archivos de Verificación SHA-256 al Entregar Discos a Clientes"],
  ["como-usar-fc-o-diff-para-comparar-dos-discos-externos", "Cómo Comparar Dos Discos Externos para Confirmar que Tienen Exactamente los Mismos Archivos"],
  ["como-encontrar-y-borrar-archivos-duplicados-en-disco-externo-seguro", "Cómo Limpiar Fotos y Vídeos Duplicados en tu Disco Externo sin Borrar Originales"],
  ["como-recuperar-un-disco-externo-despues-de-interrumpir-un-formateo", "Qué Hacer Si Se Cortó la Luz o Se Desconectó el Disco en Medio de un Formateo"],
  ["que-hacer-cuando-el-disco-externo-solo-funciona-en-un-pc-y-no-en-otro", "Mi Disco Externo Funciona en un Ordenador pero No en Otro: 6 Causas Comunes"],
  ["por-que-un-disco-externo-no-aparece-en-la-bios-uefi", "Disco Externo No Aparece en BIOS/UEFI para Arrancar: Secure Boot y Legacy USB"],
  ["como-activar-el-arranque-por-usb-en-bios-para-ssd-externo", "Cómo Configurar el Orden de Arranque USB en BIOS/UEFI para Iniciar desde SSD Externo"],
  ["error-dispositivo-usb-sobrecorriente-en-puerto-del-concentrador", "Solución a 'Sobretensión en el Puerto USB' al Conectar un Disco Externo"],
  ["que-significa-el-mensaje-necesita-formatear-el-disco-en-la-unidad", "Por Qué Windows Dice 'Necesita Formatear el Disco' (Y Por Qué Pulsar Cancelar)"],
  ["como-reparar-sector-de-arranque-corrupto-en-disco-externo", "Cómo Reparar el Sector de Arranque (Boot Sector) Corrupto de un Volumen exFAT/NTFS"],
  ["como-recuperar-archivos-de-un-disco-externo-con-sistema-de-archivos-raw-en-mac", "Cómo Leer y Rescatar un Disco Externo Corrupto o RAW desde macOS"],
  ["diferencia-entre-borrar-vaciar-papelera-y-sobrescribir-disco", "Por Qué Borrar un Archivo en tu Disco Externo No Lo Elimina Físicamente"],
  ["como-borrar-un-disco-externo-con-certificado-nist-800-88", "Estándar NIST 800-88 de Sanitización de Datos para Discos Externos Corporativos"],
  ["como-comprobar-si-un-disco-externo-tiene-errores-de-firmware", "Síntomas de Fallo de Firmware en Discos Externos y Cómo Buscar Parches Oficiales"],
  ["como-solucionar-cuello-de-botella-cuando-copias-de-un-disco-externo-a-otro", "Copiar de un Disco Externo a Otro: Por Qué Conectarlos en Controladores USB Distintos"],
  ["como-reducir-el-tiempo-de-copia-de-100000-archivos-pequenos", "Truco Técnico: Comprimir en Archivo sin Compresión (.tar/.zip Store) para Copiar Miles de Archivos"],
  ["como-hacer-que-spotlight-en-mac-no-indexe-tu-disco-externo", "Cómo Evitar que Spotlight en macOS Impida Expulsar tu Disco Externo"],
  ["que-hacer-cuando-un-disco-externo-tarda-minutos-en-montarse", "Por Qué un Disco Externo Tarda Minutos en Aparecer (Señal Temprana de Sectores Lentos)"],
  ["como-interpretar-el-graficos-de-lectura-de-hd-tune-en-disco-externo", "Cómo Interpretar la Curva de Velocidad de HD Tune para Detectar Zonas Degradadas"],
  ["como-solucionar-error-de-escritura-demorada-en-disco-externo-windows", "Solución al Error 'Error en la Escritura Demorada' en Discos Externos USB"],
  ["que-hacer-si-tu-disco-externo-se-llena-de-archivos-temporales", "Cómo Limpiar Archivos Temporales, Cachés y Miniaturas Ocultas en un Disco Externo"],
  ["como-cambiar-el-sistema-de-archivos-de-mac-a-windows-sin-disco-extra", "Qué Hacer si Quieres Cambiar de APFS a exFAT sin Perder tus Archivos (Paso Seguro)"],
  ["como-verificar-un-cable-usb-que-falla-intermitentemente", "Pruebas Prácticas para Confirmar si un Cable USB Está Causando Desconexiones"],
  ["por-que-los-discos-externos-se-desconectan-en-portatiles-en-bateria", "Gestión de Energía en Portátiles: Evitar Desconexiones de Discos sin Cargador"],
  ["como-deshabilitar-suspension-usb-en-administrador-de-dispositivos", "Cómo Desactivar 'Permitir que el Equipo Apague Este Dispositivo' en Puertos USB"],
  ["como-formatear-un-disco-externo-desde-powershell-windows", "Cómo Formatear, Particionar e Inicializar un Disco Externo desde PowerShell"],
  ["como-ver-todos-los-discos-y-particiones-en-macos-con-diskutil-list", "Guía Rápida de Comandos diskutil en macOS para Diagnosticar Discos Externos"],
  ["como-ver-discos-externos-en-linux-con-lsblk-y-dmesg", "Diagnóstico de Discos Externos en Linux con lsblk, blkid y dmesg"],
  ["como-arreglar-particion-exfat-sucia-en-linux-y-mac", "Solución al 'Dirty Bit' en Discos exFAT Mal Expulsados Entre Windows, Mac y Linux"],
  ["como-reparar-disco-ntfs-que-linux-no-deja-montar-hibernacion", "Por Qué Linux No Monta un Disco NTFS de Windows (Inicio Rápido e Hibernación)"],
  ["que-hacer-si-windows-te-pide-analizar-y-reparar-disco-externo", "Aviso 'Hay un Problema con Esta Unidad: Analizar y Reparar': Cuándo Aceptar y Cuándo No"],
  ["como-recuperar-un-pendrive-o-disco-que-muestra-menos-capacidad", "Mi Pendrive o Disco Muestra Solo 32 MB o Menos Capacidad: Cómo Restaurarlo con Diskpart"],
  ["como-quitar-particion-efi-o-de-recuperacion-de-un-disco-externo", "Cómo Borrar Particiones Protegidas EFI o de Recuperación de un Disco Reutilizado"],
  ["como-saber-si-un-disco-externo-tiene-cifrado-bitlocker-activo", "Cómo Identificar un Disco Bloqueado con BitLocker y Desbloquearlo Correctamente"],
  ["por-que-no-se-pueden-copiar-archivos-con-caracteres-especiales-mac-windows", "Caracteres Prohibidos en Nombres de Archivo (: ? * / \\) al Pasar Discos de Mac a Windows"],
  ["como-mantener-fechas-de-creacion-al-copiar-fotos-a-disco-externo", "Cómo Copiar Fotos y Vídeos a un Disco Externo Conservando las Fechas Originales"],
  ["como-saber-si-un-archivo-copiado-al-disco-externo-esta-corrupto", "Cómo Detectar Vídeos o Fotos Corruptas en un Disco Externo Antes de Borrar el Original"],
  ["que-hacer-si-tu-disco-externo-no-se-apaga-al-apagar-el-pc", "Por Qué el LED del Disco Externo Sigue Encendido con el PC Apagado (ErP en BIOS)"],
  ["como-cambiar-el-etiquetado-de-volumen-de-un-disco-externo-en-exfat-ntfs", "Límites de Caracteres al Nombrar un Disco Externo (11 en FAT32/exFAT vs 32 en NTFS)"],
  ["como-usar-un-disco-externo-en-chromebook-formateo-y-archivos", "Guía Completa para Formatear y Usar Discos Externos en Chromebook sin Errores"],
  ["por-que-un-disco-externo-en-exfat-no-acepta-enlaces-simbolicos-o-git", "Limitaciones de exFAT para Desarrolladores (Permisos POSIX, Symlinks y Repositorios)"],
  ["como-usar-un-disco-externo-como-almacenamiento-compartido-en-red-local-windows", "Cómo Compartir un Disco Duro Externo Conectado a tu PC por Red Local (SMB)"],
  ["como-usar-un-disco-externo-compartido-desde-mac-en-red-local", "Cómo Compartir un Disco Externo Conectado a tu Mac con Otros Equipos de Casa"],
  ["que-es-el-error-redundancia-ciclica-en-ssd-vs-hdd", "Diferencia Entre Error CRC en un HDD Mecánico y en un SSD Externo"],
  ["como-preparar-un-disco-externo-antes-de-enviarlo-a-garantia-rma", "Checklist Completo Antes de Enviar un Disco Duro Externo a Garantía (RMA)"],
  ["cuando-tirar-un-disco-duro-externo-y-no-arriesgar-tus-datos", "5 Señales Definitivas de que Debes Jubilar tu Disco Duro Externo Hoy Mismo"],
  ["como-migrar-toda-tu-vida-digital-de-discos-viejos-a-un-sistema-ordenado", "Plan en 4 Pasos para Consolidar Discos Externos Viejos en un Archivo Limpio y Seguro"],
  ["guia-de-primeros-auxilios-si-borraste-una-carpeta-del-disco-externo", "Primeros Auxilios Inmediatos si Acabas de Borrar por Error una Carpeta del Disco Externo"],
];
for (const [s, t] of FORMATEO_INFO) addItem("formateo-y-soluciones", "informational", s, t, s.replace(/-/g, " "));

// Verify exact counts per silo and type!
let totalTrans = 0;
let totalInfo = 0;
let totalImg = 0;
for (const [cat, q] of Object.entries(QUOTAS)) {
  const ct = buckets[cat].transactional.length;
  const ci = buckets[cat].informational.length;
  const cim = buckets[cat].transactional.filter((x) => x.requiresImage).length;
  totalTrans += ct;
  totalInfo += ci;
  totalImg += cim;
  console.log(`  ${cat.padEnd(22)} | trans=${ct}/${q.transactional} | info=${ci}/${q.informational} | img=${cim}`);
  if (ct !== q.transactional || ci !== q.informational) {
    throw new Error(`Quota mismatch in ${cat}: got trans=${ct}/${q.transactional}, info=${ci}/${q.informational}`);
  }
}
if (totalTrans !== 800 || totalInfo !== 800 || totalImg !== 20) {
  throw new Error(`Global quota mismatch: trans=${totalTrans}, info=${totalInfo}, img=${totalImg}`);
}

// =========================================================================
// BUILD INITIAL ACTIVE WAVE (20% = 320: 160 trans incl. 20 images + 160 info)
// AND VAULT DRIP SCHEDULE (80% = 1,280: 160/month = 5-6/day over 240 days)
// =========================================================================
const catOrder = Object.keys(QUOTAS);

// Extract 20 flagship image items first
const flagships = [];
const transPools = {};
const infoPools = {};
for (const cat of catOrder) {
  flagships.push(...buckets[cat].transactional.filter((x) => x.requiresImage));
  transPools[cat] = buckets[cat].transactional.filter((x) => !x.requiresImage);
  infoPools[cat] = [...buckets[cat].informational];
}

function popRoundRobin(pools, count) {
  const out = [];
  let idx = 0;
  while (out.length < count) {
    let progressed = false;
    for (let k = 0; k < catOrder.length && out.length < count; k++) {
      const cat = catOrder[(idx + k) % catOrder.length];
      if (pools[cat].length > 0) {
        out.push(pools[cat].shift());
        progressed = true;
      }
    }
    if (!progressed) break;
    idx++;
  }
  return out;
}

// Day-1 Active Wave (320 items = 20 flagships + 140 other trans + 160 info)
const day1TransRest = popRoundRobin(transPools, 140);
const day1Info = popRoundRobin(infoPools, 160);
const day1Items = [...flagships, ...day1TransRest, ...day1Info].map((item) => ({
  ...item,
  seoStatus: "indexed",
  releaseAt: LAUNCH_DATE,
  status: "pending",
}));

// Remaining Vault items (640 trans + 640 info = 1,280), Round-Robin across silos, alternating trans <-> info
const vaultTrans = popRoundRobin(transPools, 640);
const vaultInfo = popRoundRobin(infoPools, 640);
const vaultInterleaved = [];
for (let i = 0; i < 640; i++) {
  vaultInterleaved.push(vaultTrans[i]);
  vaultInterleaved.push(vaultInfo[i]);
}

function addDaysIso(baseIso, days) {
  const d = new Date(`${baseIso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

// Uniform daily schedule: 160 items per 30 days (10% monthly) over 240 days (2026-12-13 .. 2027-08-09)
const vaultItems = [];
let cursor = 0;
for (let day = 0; day < 240; day++) {
  const quotaToday = Math.floor(((day + 1) * 160) / 30) - Math.floor((day * 160) / 30);
  const releaseDate = addDaysIso(LAUNCH_DATE, day + 1);
  for (let j = 0; j < quotaToday && cursor < vaultInterleaved.length; j++, cursor++) {
    vaultItems.push({
      ...vaultInterleaved[cursor],
      seoStatus: "vault",
      releaseAt: releaseDate,
      status: "pending",
    });
  }
}

if (cursor !== 1280 || day1Items.length !== 320 || vaultItems.length !== 1280) {
  throw new Error(`Schedule mismatch: day1=${day1Items.length}, vault=${vaultItems.length}, cursor=${cursor}`);
}

const fullPlan = [...day1Items, ...vaultItems];
fs.writeFileSync(OUT_PLAN, fullPlan.map((o) => JSON.stringify(o)).join("\n") + "\n");
console.log(
  `✓ Saved data/seo-plan.json: ${fullPlan.length} items (Day-1 indexed=${day1Items.length} incl. ${flagships.length} with image; Vault=${vaultItems.length} from ${vaultItems[0].releaseAt} to ${vaultItems[vaultItems.length - 1].releaseAt})`
);

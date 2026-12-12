#!/usr/bin/env node
/**
 * Image Generation Pipeline with HARD CAP = 20 images (discoexterno.com)
 * - Only items in data/seo-plan.json with requiresImage === true
 * - Calls Supabase Edge Function discoexterno-images (gpt-image-2.5-flare, quality: "low", output_format: "webp")
 * - Local + remote hard safety lock: NEVER generates more than 20 images
 * - Compresses with sharp to 1200x675 .webp < 95 KB in public/img/articulos/{slug}.webp
 * - Logs prompts and visual signatures in data/used-image-prompts.json
 *
 * Usage:
 *   node scripts/generate-image.mjs --slug <slug>
 *   node scripts/generate-image.mjs --all
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import sharp from "sharp";

const ROOT = process.cwd();
const MAX_TOTAL_IMAGES = 20;
const MAX_BYTES = 95 * 1000;
const ENDPOINT = "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/discoexterno-images";
const OUT_DIR = path.join(ROOT, "public", "img", "articulos");
const LOG_PATH = path.join(ROOT, "data", "used-image-prompts.json");
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");

const envFile = path.join(ROOT, ".env.local");
const env = fs.existsSync(envFile)
  ? Object.fromEntries(
      fs
        .readFileSync(envFile, "utf8")
        .split("\n")
        .filter((l) => l.includes("="))
        .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()])
    )
  : {};

const TOKEN = process.env.DE_IMG_TOKEN || env.DE_IMG_TOKEN;
if (!TOKEN) throw new Error("Falta DE_IMG_TOKEN en .env.local");

const log = fs.existsSync(LOG_PATH)
  ? JSON.parse(fs.readFileSync(LOG_PATH, "utf8"))
  : { max: MAX_TOTAL_IMAGES, apiCalls: 0, images: [] };

const saveLog = () => fs.writeFileSync(LOG_PATH, JSON.stringify(log, null, 2));

const plan = fs
  .readFileSync(PLAN_PATH, "utf8")
  .trim()
  .split("\n")
  .filter(Boolean)
  .map((l) => JSON.parse(l));

const flagged = plan.filter((i) => i.requiresImage === true);
if (flagged.length > MAX_TOTAL_IMAGES) {
  throw new Error(`El plan marca ${flagged.length} imágenes, excediendo el tope de ${MAX_TOTAL_IMAGES}`);
}

const SETTINGS = [
  "a clean matte walnut creator desk beside a modern silver aluminum laptop and braided USB-C cable",
  "a minimalist brushed-slate studio surface with soft natural side light from a large window",
  "a sleek dark-charcoal gaming desk next to a modern white console and clean braided cable",
  "a professional video editing workstation desk with color-grading monitor bokeh in the background",
  "a crisp Scandinavian birch wood office desk with subtle metallic accessories and morning sunlight",
  "an architectural light-concrete desk next to a mirrorless full-frame camera and SD cards",
  "a dark anodized aluminum stand with subtle cool cyan ambient studio rim lighting",
  "a clean outdoor photographer travel flat-lay on dark ballistic nylon gear pouch",
  "a quiet home office oak shelf hosting a compact matte black desktop storage setup",
  "a bright studio workbench with precision screwdrivers and thermal pads for NVMe assembly",
  "a sleek glass-and-walnut executive desk with soft overcast daylight illumination",
  "a tidy minimalist apartment workspace next to a modern compact desktop computer",
  "a dark-granite studio pedestal showing refined metallic chamfered hardware edges",
  "a modern dual-monitor desk setup with clean cable management and neutral linen backdrop",
  "a travel filmmaker wooden café table with compact cinema camera rig softly blurred behind",
  "a dedicated home network cabinet shelf with clean Ethernet patch cables and soft LED glow",
  "a crisp light-gray felt desk mat with minimalist aluminum keyboard edge visible",
  "a clean studio macro surface with warm tungsten key light and cool teal fill light",
  "a neat minimalist desk next to a sleek titanium smartphone mounted on a magnetic rig",
  "a contemporary Spanish studio workspace with warm natural afternoon window light",
];

const LIGHT = [
  "soft diffused natural window daylight",
  "crisp editorial studio key light with clean specular highlights",
  "balanced overcast daylight with gentle architectural shadows",
  "warm late-afternoon directional side light",
  "cool precision tech studio lighting with soft rim contrast",
];

const ANGLES = [
  "45-degree elevated three-quarter editorial angle",
  "low-angle macro hero shot highlighting anodized aluminum texture and USB-C port",
  "clean top-down flat-lay composition with shallow depth of field",
  "three-quarter front view showing compact thickness and braided cable connection",
  "subtle eye-level product perspective with soft studio background bokeh",
];

const hash = (s) => parseInt(crypto.createHash("md5").update(s).digest("hex").slice(0, 8), 16);

function buildPrompt(item) {
  const usedSettings = new Set(log.images.map((i) => i.setting));
  const usedSigs = new Set(log.images.map((i) => i.signature));
  let h = hash(item.slug);
  for (let k = 0; k < 200; k++, h++) {
    const setting = SETTINGS[h % SETTINGS.length];
    if (usedSettings.has(setting) && usedSettings.size < SETTINGS.length) continue;
    const light = LIGHT[(h >>> 3) % LIGHT.length];
    const angle = ANGLES[(h >>> 5) % ANGLES.length];
    const signature = `${setting}|${light}|${angle}`;
    if (usedSigs.has(signature)) continue;
    const subject =
      item.imageSubject ||
      `a realistic compact USB-C external solid state drive with braided cable for ${item.primaryKeyword}`;
    const prompt = `Editorial hardware photograph of ${subject}, placed on ${setting}, ${angle}, ${light}`;
    const alt = item.imageAltBase || `${item.suggestedTitle} — fotografía realista de unidad de almacenamiento externo`;
    return { prompt, setting, light, angle, subject, signature, alt };
  }
  throw new Error("No quedan combinaciones visuales únicas");
}

async function compressWebp(buf) {
  for (const q of [72, 64, 56, 48, 42, 36]) {
    const out = await sharp(buf)
      .resize(1200, 675, { fit: "cover", position: "attention" })
      .webp({ quality: q, effort: 6 })
      .toBuffer();
    if (out.length < MAX_BYTES) return out;
  }
  return sharp(buf).resize(1000, 563, { fit: "cover" }).webp({ quality: 38 }).toBuffer();
}

async function generateOne(item) {
  const dest = path.join(OUT_DIR, `${item.slug}.webp`);
  if (fs.existsSync(dest) && fs.statSync(dest).size < MAX_BYTES) {
    console.log(`✓ ya existe ${item.slug}.webp (${(fs.statSync(dest).size / 1024).toFixed(1)} KB)`);
    return;
  }
  const existingFiles = fs.existsSync(OUT_DIR)
    ? fs.readdirSync(OUT_DIR).filter((f) => f.endsWith(".webp")).length
    : 0;
  if (log.apiCalls >= MAX_TOTAL_IMAGES || existingFiles >= MAX_TOTAL_IMAGES) {
    throw new Error(`TOPE ALCANZADO: ${MAX_TOTAL_IMAGES} imágenes. Bloqueada cualquier llamada extra.`);
  }
  if (!item.requiresImage) {
    throw new Error(`${item.slug} no tiene requiresImage: true`);
  }

  const p = buildPrompt(item);
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-de-token": TOKEN,
    },
    body: JSON.stringify({ slug: item.slug, prompt: p.prompt }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.ok || !data.b64) {
    throw new Error(`API error (${res.status}): ${data.error || "respuesta inválida"}`);
  }

  log.apiCalls++;
  const out = await compressWebp(Buffer.from(data.b64, "base64"));
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(dest, out);
  const meta = await sharp(out).metadata();
  log.images.push({
    slug: item.slug,
    category: item.category,
    ...p,
    model: data.model || "gpt-image-2.5-flare",
    quality: "low",
    bytes: out.length,
    width: meta.width,
    height: meta.height,
    createdAt: new Date().toISOString(),
  });
  saveLog();
  console.log(`✓ ${item.slug}.webp · ${(out.length / 1024).toFixed(1)} KB · ${log.apiCalls}/${MAX_TOTAL_IMAGES}`);
}

const slugIdx = process.argv.indexOf("--slug");
const targets =
  slugIdx > -1
    ? plan.filter((i) => i.slug === process.argv[slugIdx + 1])
    : process.argv.includes("--all")
      ? flagged
      : [];

if (targets.length === 0) {
  console.log("Uso: node scripts/generate-image.mjs --slug <slug> | --all");
  process.exit(1);
}

for (const t of targets) {
  try {
    await generateOne(t);
  } catch (err) {
    console.error(`✗ ${t.slug}:`, err.message);
    if (/TOPE|billing|quota|unauthorized|model|not found/i.test(err.message)) {
      process.exit(1);
    }
  }
}

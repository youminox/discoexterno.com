#!/usr/bin/env node
/**
 * ISR Vault CLI Manager for discoexterno.com
 * Usage:
 *   node scripts/manage_vault.mjs status
 *   node scripts/manage_vault.mjs release --count 10
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const INDEX_PATH = path.join(ROOT, "data", "articles-index.json");
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");

const cmd = process.argv[2] || "status";
const today = new Date().toISOString().slice(0, 10);

function readIndex() {
  if (!fs.existsSync(INDEX_PATH)) {
    throw new Error("Ejecuta primero `node scripts/build-index.mjs`");
  }
  return JSON.parse(fs.readFileSync(INDEX_PATH, "utf8"));
}

if (cmd === "status") {
  const index = readIndex();
  const wp = index.filter((a) => a.source === "wp");
  const news = index.filter((a) => a.source === "new");
  const indexedNow = index.filter((a) => a.seoStatus === "indexed" || (a.seoStatus === "vault" && a.releaseAt <= today));
  const futureVault = index.filter((a) => a.seoStatus === "vault" && a.releaseAt > today);
  const byMonth = {};
  for (const a of futureVault) {
    const ym = a.releaseAt.slice(0, 7);
    byMonth[ym] = (byMonth[ym] || 0) + 1;
  }
  const dates = futureVault.map((a) => a.releaseAt).sort();
  console.log("=== ESTADO BÓVEDA ISR — discoexterno.com ===");
  console.log(`Fecha actual:           ${today}`);
  console.log(`Total artículos repo:   ${index.length} (${wp.length} WP + ${news.length} nuevos)`);
  console.log(`Activos hoy (indexed):  ${indexedNow.length}`);
  console.log(`En bóveda (futuros):    ${futureVault.length}`);
  if (dates.length > 0) {
    console.log(`Ventana de goteo:       ${dates[0]} → ${dates[dates.length - 1]}`);
    console.log("Distribución mensual:", byMonth);
  }
  process.exit(0);
}

if (cmd === "release") {
  const idx = process.argv.indexOf("--count");
  const count = idx > -1 ? Math.max(1, parseInt(process.argv[idx + 1], 10) || 0) : 0;
  if (!count) {
    console.error("Uso: node scripts/manage_vault.mjs release --count N");
    process.exit(1);
  }
  const index = readIndex();
  const candidates = index
    .filter((a) => a.seoStatus === "vault" && a.releaseAt > today)
    .sort((a, b) => a.releaseAt.localeCompare(b.releaseAt))
    .slice(0, count);

  const releasedPaths = new Set();
  for (const c of candidates) {
    const abs = path.join(ROOT, c.file);
    if (!fs.existsSync(abs)) continue;
    const doc = JSON.parse(fs.readFileSync(abs, "utf8"));
    doc.seoStatus = "indexed";
    doc.releaseAt = today;
    doc.datePublished = today;
    doc.dateModified = today;
    fs.writeFileSync(abs, JSON.stringify(doc, null, 2));
    releasedPaths.add(c.path);
  }

  if (fs.existsSync(PLAN_PATH) && releasedPaths.size > 0) {
    const lines = fs
      .readFileSync(PLAN_PATH, "utf8")
      .trim()
      .split("\n")
      .filter(Boolean)
      .map((l) => {
        const obj = JSON.parse(l);
        if (releasedPaths.has(obj.path)) {
          obj.seoStatus = "indexed";
          obj.releaseAt = today;
        }
        return JSON.stringify(obj);
      });
    fs.writeFileSync(PLAN_PATH, lines.join("\n") + "\n");
  }

  console.log(`✓ Liberados manualmente ${releasedPaths.size} artículos con fecha ${today}. Ejecuta 'node scripts/build-index.mjs'.`);
  process.exit(0);
}

console.error(`Comando desconocido: ${cmd}. Usa 'status' o 'release --count N'.`);
process.exit(1);

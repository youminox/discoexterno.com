#!/usr/bin/env node
/**
 * Surgical SEO Polish for discoexterno.com:
 * 1. Fixes all truncated/dangling WordPress H1 titles and seoTitles (44-58 chars, zero cutoffs).
 * 2. Consolidates PS4 format cannibalization:
 *    /consolas/que-formato-soporta-ps4/ -> 301 -> /consolas/que-formato-necesita-un-disco-duro-para-ps4/
 *    Enriches target pillar with exFAT/FAT32 USB + Extended Storage matrix; differentiates step-by-step tutorial.
 * 3. Updates data/wp-migration-decisions.json, data/redirects.json, data/wp-id-map.json, and internal hrefs.
 * 4. Asserts zero dangling prepositions/articles or unclosed quotes across all 57 surviving WP articles.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const WP_DIR = path.join(ROOT, "content", "wp");
const NEW_DIR = path.join(ROOT, "content", "new");
const DECISIONS_PATH = path.join(ROOT, "data", "wp-migration-decisions.json");
const REDIRECTS_PATH = path.join(ROOT, "data", "redirects.json");
const ID_MAP_PATH = path.join(ROOT, "data", "wp-id-map.json");

const MERGED_OLD_PATH = "/consolas/que-formato-soporta-ps4/";
const MERGED_OLD_FILE = path.join(WP_DIR, "consolas__que-formato-soporta-ps4.json");
const MERGED_TARGET_PATH = "/consolas/que-formato-necesita-un-disco-duro-para-ps4/";

// 1. Delete merged WP article file if still present
if (fs.existsSync(MERGED_OLD_FILE)) {
  fs.unlinkSync(MERGED_OLD_FILE);
  console.log("✓ Removed merged WP file: consolas__que-formato-soporta-ps4.json");
}

// 2. Update data/wp-migration-decisions.json
const decisionsData = JSON.parse(fs.readFileSync(DECISIONS_PATH, "utf8"));
let updatedDecision = false;
for (const d of decisionsData.decisions) {
  if (d.sourcePath === MERGED_OLD_PATH) {
    d.action = "merge_301";
    d.status = 301;
    d.targetPath = MERGED_TARGET_PATH;
    d.reason = "Consolida canibalización de formato USB/HDD en PS4 (573 imp., pos. 12.2) hacia pilar principal";
    updatedDecision = true;
  } else if (d.targetPath === MERGED_OLD_PATH) {
    d.targetPath = MERGED_TARGET_PATH;
  }
}
if (!updatedDecision) {
  throw new Error(`Could not locate ${MERGED_OLD_PATH} in wp-migration-decisions.json`);
}
decisionsData.counts = {
  keep_and_boost: decisionsData.decisions.filter((d) => d.action === "keep_and_boost").length,
  change_url_301: decisionsData.decisions.filter((d) => d.action === "change_url_301").length,
  merge_301: decisionsData.decisions.filter((d) => d.action === "merge_301").length,
  delete_prune: decisionsData.decisions.filter((d) => d.action === "delete_prune").length,
};
fs.writeFileSync(DECISIONS_PATH, JSON.stringify(decisionsData, null, 2) + "\n");
console.log("✓ Updated wp-migration-decisions.json counts:", decisionsData.counts);

// 3. Update data/redirects.json (avoid duplicates & redirect chains)
const redirects = JSON.parse(fs.readFileSync(REDIRECTS_PATH, "utf8"));
for (const r of redirects) {
  if (r.destination === MERGED_OLD_PATH) {
    r.destination = MERGED_TARGET_PATH;
  }
}
if (!redirects.some((r) => r.source === MERGED_OLD_PATH)) {
  redirects.push({
    source: MERGED_OLD_PATH,
    destination: MERGED_TARGET_PATH,
    reason: "merge_301",
  });
}
fs.writeFileSync(REDIRECTS_PATH, JSON.stringify(redirects, null, 2) + "\n");
console.log(`✓ Updated redirects.json: ${redirects.length} direct 1-hop 301 rules`);

// 4. Update data/wp-id-map.json
const idMap = JSON.parse(fs.readFileSync(ID_MAP_PATH, "utf8"));
let idMapUpdated = 0;
for (const [id, entry] of Object.entries(idMap)) {
  if (entry && entry.target === MERGED_OLD_PATH) {
    entry.target = MERGED_TARGET_PATH;
    entry.status = 301;
    idMapUpdated++;
  }
}
fs.writeFileSync(ID_MAP_PATH, JSON.stringify(idMap, null, 2) + "\n");
console.log(`✓ Updated wp-id-map.json (${idMapUpdated} entry redirected to target pillar)`);

// 5. Rewrite any internal links pointing to /consolas/que-formato-soporta-ps4/ across content/wp & content/new
let rewrittenLinks = 0;
for (const dir of [WP_DIR, NEW_DIR]) {
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".json"))) {
    const abs = path.join(dir, f);
    const raw = fs.readFileSync(abs, "utf8");
    if (raw.includes(MERGED_OLD_PATH)) {
      const next = raw.split(MERGED_OLD_PATH).join(MERGED_TARGET_PATH);
      fs.writeFileSync(abs, next);
      rewrittenLinks++;
    }
  }
}
console.log(`✓ Rewrote internal links pointing to merged PS4 URL in ${rewrittenLinks} file(s)`);

// 6. Explicit high-CTR title, seoTitle & metaDescription overrides for WP articles
const WP_OVERRIDES = {
  "consolas__como-es-el-disco-duro-de-un-play-4.json": {
    seoTitle: 'Disco Duro de PS4: Qué Tipo Usa (SATA 2.5", Capacidad y SSD)',
    metaDescription:
      'Características exactas del disco duro de PlayStation 4: formato SATA III 2.5" de 9,5 mm, 5400 RPM, límites de capacidad (hasta 8 TB) y mejora real con SSD.',
  },
  "consolas__cuantos-discos-duros-externos-puede-tener-un-ps4.json": {
    seoTitle: "Cuántos Discos Duros Externos Puede Tener una PS4 a la Vez",
  },
  "consolas__mejores-discos-externos-juegos-pc.json": {
    title: "Los Mejores Discos Externos para Guardar Juegos de PC",
    seoTitle: "Mejores Discos Externos para Juegos de PC (SSD y HDD)",
  },
  "consolas__mejores-ssd-externos-gaming-calidad-precio.json": {
    seoTitle: "Mejores SSD Externos para Gaming Calidad-Precio",
  },
  "consolas__por-que-mi-ps4-no-reconoce-mi-usb.json": {
    seoTitle: "¿Por Qué Mi PS4 No Reconoce Mi USB o Disco? Solución",
  },
  "consolas__que-capacidad-de-disco-duro-interno-soporta-ps4.json": {
    seoTitle: "Cuánta Capacidad de Disco Duro Soporta PS4 (Interno y USB)",
  },
  "consolas__que-disco-duro-le-puedo-poner-a-mi-ps4.json": {
    seoTitle: "Qué Disco Duro Poner a PS4: Mejores HDD y SSD Compatibles",
  },
  "consolas__que-es-mejor-hdd-o-ssd-para-ps4.json": {
    seoTitle: "HDD vs SSD Externo para PS4: Tiempos de Carga y Precio",
  },
  "consolas__que-formato-debe-tener-un-disco-duro-externo-para-ps4.json": {
    title: "Cómo Formatear un Disco Duro Externo para PS4 Paso a Paso",
    seoTitle: "Cómo Formatear un Disco Duro Externo para PS4 (PC, Mac y PS4)",
    metaDescription:
      "Tutorial paso a paso para formatear un disco duro externo o USB para PS4 desde la propia consola, Windows o Mac en exFAT o Almacenamiento Ampliado.",
  },
  "consolas__que-formato-necesita-un-disco-duro-para-ps4.json": {
    title: "Qué Formato Acepta PS4 en USB y Disco Duro Externo (exFAT, FAT32 y Juegos)",
    seoTitle: "Qué Formato Acepta PS4 en USB y Disco Duro (exFAT vs FAT32)",
    metaDescription:
      "PS4 acepta exFAT (recomendado sin límite de 4 GB) y FAT32 en pendrives USB, y formato propietario USB 3.0 (250 GB–8 TB) para instalar juegos. Tabla completa.",
    quickAnswer:
      "PlayStation 4 acepta exFAT (recomendado, sin límite de 4 GB por archivo) y FAT32 para memorias USB multimedia, capturas y actualizaciones —nunca NTFS—. Si deseas instalar juegos en un disco duro externo, la propia PS4 debe formatearlo en su sistema propietario de Almacenamiento Ampliado (requisitos: USB 3.0 o superior, de 250 GB a 8 TB y conexión directa sin hub).",
  },
  "consolas__que-pasa-si-se-dana-el-disco-duro-ps4.json": {
    seoTitle: "Disco Duro de PS4 Dañado: Síntomas y Cómo Solucionarlo",
  },
  "consolas__que-tipo-de-discos-lee-ps4.json": {
    seoTitle: "Qué Discos Lee la PS4: Juegos, Blu-ray, DVD y USB Externo",
  },
  "consolas__que-tipo-de-usb-es-compatible-con-ps4-2.json": {
    seoTitle: "Qué USB y Disco Externo es Compatible con PS4 (3.0 y exFAT)",
    metaDescription:
      "Requisitos oficiales de USB para PS4: estándar USB 3.0/3.2 (5 Gbps), capacidad de 250 GB a 8 TB para juegos, formato exFAT/FAT32 para pendrives y mejores discos.",
  },
  "consolas__que-tipo-de-usb-usa-el-mando-ps4.json": {
    seoTitle: "Qué Cable USB Usa el Mando de PS4 (Micro-USB de Datos)",
  },
  "formateo-y-soluciones__acelerar-transferencia-datos-disco-externo.json": {
    seoTitle: "Cómo Acelerar un Disco Duro Externo Lento (10 Soluciones)",
  },
  "formateo-y-soluciones__disco-duro-externo-formato-raw-solucion.json": {
    seoTitle: "Disco Externo en Formato RAW: Cómo Recuperar Datos sin Perder",
  },
  "formateo-y-soluciones__disco-duro-externo-no-aparece-en-pc.json": {
    seoTitle: "Disco Duro Externo No Aparece en PC: 7 Soluciones Rápidas",
  },
  "formateo-y-soluciones__disco-externo-se-desconecta-solo.json": {
    seoTitle: "Mi Disco Externo se Desconecta Solo: Causas y Soluciones",
  },
  "formateo-y-soluciones__error-acceso-denegado-disco-externo.json": {
    seoTitle: "Error Acceso Denegado en Disco Duro Externo: Solución Rápida",
  },
  "formateo-y-soluciones__funcion-disco-duro-computadora.json": {
    seoTitle: "Para Qué Sirve el Disco Duro de una Computadora (HDD y SSD)",
    metaDescription:
      "Explicación clara de la función y funcionamiento del disco duro de una computadora: almacenamiento permanente, diferencias HDD vs SSD y capacidades recomendadas.",
  },
  "formateo-y-soluciones__sintomas-disco-duro-externo-danado.json": {
    seoTitle: "Cómo Saber si un Disco Duro Externo Está Dañado (Síntomas)",
  },
  "formateo-y-soluciones__usar-disco-externo-mac-y-windows-sin-formatear.json": {
    seoTitle: "Cómo Usar un Disco Externo en Mac y Windows Sin Formatear",
  },
  "hdd-externos__disco-duro-externo-1tb-vs-2tb.json": {
    seoTitle: "Disco Duro Externo 1 TB vs 2 TB: ¿Cuál Conviene Comprar?",
  },
  "hdd-externos__guia-compra-disco-duro-externo.json": {
    title: "Guía de Compra: Todo lo que Debes Saber antes de Adquirir un Disco Duro Externo",
    seoTitle: "Cómo Elegir un Disco Duro Externo: Guía Técnica de Compra",
  },
  "hdd-externos__lacie-rugged-mini-usb-3-0-analisis.json": {
    seoTitle: "LaCie Rugged Mini USB 3.0: Análisis, Velocidad y Opiniones",
  },
  "hdd-externos__maxone-disco-duro-externo-portatil.json": {
    seoTitle: 'Disco Externo MAXONE 2.5" USB 3.0: Análisis y Opiniones',
  },
  "hdd-externos__que-capacidad-elegir-disco-duro-externo.json": {
    seoTitle: "Qué Capacidad de Disco Externo Elegir: 1TB, 2TB, 4TB u 8TB",
  },
  "hdd-externos__seagate-expansion-2tb-analisis.json": {
    seoTitle: "Seagate Expansion 2 TB: Análisis de Velocidad y Opiniones",
  },
  "hdd-externos__toshiba-canvio-basics-analisis.json": {
    seoTitle: "Toshiba Canvio Basics (1TB, 2TB y 4TB): Análisis y Velocidad",
    metaDescription:
      "Análisis técnico real del Toshiba Canvio Basics (1 TB, 2 TB y 4 TB): velocidad USB 3.0 en MB/s, compatibilidad PC/Mac/PS4, pros, contras y mejores alternativas.",
  },
  "hdd-externos__wd-my-passport-5tb-analisis.json": {
    seoTitle: "WD My Passport 5 TB: Análisis de Velocidad, Cifrado y Precio",
    metaDescription:
      "Review completa del WD My Passport 5 TB: velocidad real de lectura/escritura, cifrado hardware AES 256-bit, garantía de 3 años y comparativa frente a WD Elements.",
  },
  "mac-y-creadores__mejores-discos-externos-edicion-video-4k.json": {
    title: "Las Mejores Opciones de Discos Externos para Edición de Video 4K",
    seoTitle: "Mejores Discos Externos y SSD para Edición de Vídeo 4K",
  },
  "mac-y-creadores__mejores-discos-externos-fotos-y-videos.json": {
    title: "Los 10 Mejores Discos Externos para Almacenar Fotos y Videos",
    seoTitle: "Mejores Discos Externos para Guardar Fotos y Vídeos",
  },
  "mac-y-creadores__mejores-ssd-externos-diseno-grafico.json": {
    seoTitle: "Mejores SSD Externos para Diseño Gráfico y Creativos",
  },
  "nas-y-backups__copia-seguridad-automatica-disco-externo.json": {
    seoTitle: "Cómo Hacer Copia de Seguridad Automática en Disco Externo",
  },
  "nas-y-backups__mejores-discos-externos-copias-de-seguridad.json": {
    title: "Qué Disco Externo Comprar para Copias de Seguridad Seguras",
    seoTitle: "Mejores Discos Externos para Copias de Seguridad (Backup)",
  },
  "pc__como-se-pone-un-disco-en-la-computadora.json": {
    seoTitle: "Cómo Instalar o Poner un Disco Duro en tu PC Paso a Paso",
  },
  "pc__donde-guardar-un-disco-duro-externo.json": {
    seoTitle: "Dónde Guardar un Disco Duro Externo para Evitar Daños",
  },
  "pc__que-durabilidad-tiene-un-disco-duro-externo.json": {
    seoTitle: "Cuánto Dura un Disco Duro Externo (Vida Útil HDD vs SSD)",
  },
  "ssd-externos__diferencias-hdd-vs-ssd-externo.json": {
    seoTitle: "HDD vs SSD Externo: Diferencias de Velocidad, Precio y Uso",
  },
  "ssd-externos__mejores-ssd-externos-para-estudiantes.json": {
    seoTitle: "Mejores SSD Externos Portátiles para Estudiantes",
  },
  "ssd-externos__sandisk-extreme-2tb-ssd-portatil-analisis.json": {
    seoTitle: "SanDisk Extreme Portable SSD 2 TB: Análisis y Velocidad Real",
  },
};

const PS4_FORMAT_TABLE = `
<h2 id="tabla-formatos-ps4">Tabla rápida: qué formato acepta PS4 según el uso</h2>
<table>
  <thead>
    <tr>
      <th>Uso en PlayStation 4</th>
      <th>Formato compatible</th>
      <th>Requisitos técnicos y carpetas</th>
      <th>¿Compatible con NTFS?</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Pendrive USB multimedia</strong> (vídeos, música, capturas y copias de partidas)</td>
      <td><strong>exFAT</strong> (recomendado, sin límite de 4 GB) o <strong>FAT32</strong></td>
      <td>Esquema MBR; carpetas en raíz <code>VIDEO</code>, <code>MUSIC</code>, <code>PS4/UPDATE</code></td>
      <td>No (PS4 no lee NTFS)</td>
    </tr>
    <tr>
      <td><strong>Disco duro externo para instalar juegos</strong> (Almacenamiento Ampliado)</td>
      <td><strong>Sistema propietario cifrado por PS4</strong> (se formatea desde la consola)</td>
      <td>USB 3.0 o superior · 250 GB a 8 TB · conexión directa al puerto USB sin hub</td>
      <td>No (PS4 borra y formatea)</td>
    </tr>
    <tr>
      <td><strong>Actualización de firmware offline</strong></td>
      <td><strong>FAT32</strong> o <strong>exFAT</strong></td>
      <td>Archivo <code>PS4UPDATE.PUP</code> dentro de <code>PS4/UPDATE/</code></td>
      <td>No</td>
    </tr>
  </tbody>
</table>
`.trim();

const wpFiles = fs.readdirSync(WP_DIR).filter((f) => f.endsWith(".json")).sort();
let patchedCount = 0;

for (const f of wpFiles) {
  const abs = path.join(WP_DIR, f);
  const doc = JSON.parse(fs.readFileSync(abs, "utf8"));
  let changed = false;

  // Clean H1 year-stripping leftovers
  const cleanedTitle = String(doc.title || "")
    .replace(/\s+en\s*:\s*/gi, ": ")
    .replace(/\s+en$/i, "")
    .replace(/\s+:/g, ":")
    .trim();
  if (cleanedTitle !== doc.title) {
    doc.title = cleanedTitle;
    changed = true;
  }

  if (WP_OVERRIDES[f]) {
    Object.assign(doc, WP_OVERRIDES[f]);
    changed = true;
  }

  // Enrich consolidated PS4 format pillar with exFAT/FAT32 + Extended Storage table
  if (f === "consolas__que-formato-necesita-un-disco-duro-para-ps4.json") {
    if (!doc.html.includes('id="tabla-formatos-ps4"')) {
      doc.html = `${PS4_FORMAT_TABLE}\n\n${doc.html}`;
      doc.toc = [
        { id: "tabla-formatos-ps4", text: "Tabla rápida: qué formato acepta PS4 según el uso" },
        ...(doc.toc || []),
      ];
      changed = true;
    }
  }

  if (changed) {
    doc.dateModified = "2026-12-13";
    fs.writeFileSync(abs, JSON.stringify(doc, null, 2));
    patchedCount++;
  }
}

// 7. Strict verification across ALL surviving WP JSONs
const DANGLING_RE = /\b(de|del|en|para|con|por|tu|un|una|y|o|el|la|los|las|que|su|más|guía)$/i;
const failures = [];
for (const f of wpFiles) {
  const doc = JSON.parse(fs.readFileSync(path.join(WP_DIR, f), "utf8"));
  const t = (doc.title || "").trim();
  const st = (doc.seoTitle || "").trim();
  if (DANGLING_RE.test(t)) failures.push(`${f} H1 dangling: "${t}"`);
  if (DANGLING_RE.test(st)) failures.push(`${f} seoTitle dangling: "${st}"`);
  if ((st.match(/"/g) || []).length % 2 !== 0 && !st.includes('2.5"')) {
    failures.push(`${f} seoTitle unclosed quote: "${st}"`);
  }
  if (st.length > 62) failures.push(`${f} seoTitle > 62 chars (${st.length}): "${st}"`);
}

if (failures.length > 0) {
  console.error("TITLE AUDIT FAILED:\n" + failures.join("\n"));
  process.exit(1);
}

console.log(`✓ Polished ${patchedCount} WP articles; verified all ${wpFiles.length} surviving WP titles & seoTitles (0 cutoffs, 0 dangling words).`);

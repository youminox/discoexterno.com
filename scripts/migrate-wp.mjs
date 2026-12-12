#!/usr/bin/env node
/**
 * Surgical WordPress Migration, Consolidation & Content Pruning Script for discoexterno.com
 *
 * Reads:
 *   - discoexterno.WordPress.2026-12-12.xml (466 published posts + 5 published pages = 471 URLs + 8 categories)
 *   - data/gsc-pages-16m.json
 *   - data/categories.json
 *
 * Outputs:
 *   - data/wp-migration-decisions.json (471 post/page decisions + 8 category decisions)
 *   - data/redirects.json              (all direct 1-hop 301 redirects)
 *   - data/gone-410.json               (all 330 pruned matrix-spam 410 Gone paths)
 *   - data/wp-id-map.json              (?p= / ?page_id= map -> { status: 301|410, target })
 *   - data/wp-upload-map.json          (surviving WP upload paths -> /img/wp/{slug}.webp)
 *   - content/wp/{urlCat}__{slug}.json (58 boosted & consolidated WP articles)
 *   - public/img/wp/{slug}.webp        (optimized < 95 KB WebP images for surviving WP posts)
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import sharp from "sharp";

const ROOT = process.cwd();
const XML_PATH = path.join(ROOT, "discoexterno.WordPress.2026-12-12.xml");
const GSC_PATH = path.join(ROOT, "data", "gsc-pages-16m.json");
const CATS_PATH = path.join(ROOT, "data", "categories.json");
const WP_OUT_DIR = path.join(ROOT, "content", "wp");
const WP_IMG_DIR = path.join(ROOT, "public", "img", "wp");
const LAUNCH_DATE = "2026-12-12";
const MAX_IMG_BYTES = 95 * 1000;

const gscMap = JSON.parse(fs.readFileSync(GSC_PATH, "utf8"));
const categories = JSON.parse(fs.readFileSync(CATS_PATH, "utf8"));
const validCats = new Set(categories.map((c) => c.slug));

// Parse WordPress XML via python3 xml.etree for clean speed and accuracy
const pyScript = `
import xml.etree.ElementTree as ET, json, sys

tree = ET.parse(sys.argv[1])
root = tree.getroot()
ns = {
    "wp": "http://wordpress.org/export/1.2/",
    "content": "http://purl.org/rss/1.0/modules/content/",
    "excerpt": "http://wordpress.org/export/1.2/excerpt/",
}
ch = root.find("channel")
cats = []
for c in ch.findall("wp:category", ns):
    cats.append({
        "id": c.findtext("wp:term_id", namespaces=ns) or "",
        "slug": c.findtext("wp:category_nicename", namespaces=ns) or "",
        "name": c.findtext("wp:cat_name", namespaces=ns) or "",
    })

atts = {}
items_out = []
for it in ch.findall("item"):
    ptype = it.findtext("wp:post_type", namespaces=ns) or ""
    pstatus = it.findtext("wp:status", namespaces=ns) or ""
    if ptype == "attachment":
        pid = it.findtext("wp:post_id", namespaces=ns) or ""
        url = it.findtext("wp:attachment_url", namespaces=ns) or ""
        atts[pid] = url
        continue
    if ptype not in ("post", "page") or pstatus != "publish":
        continue
    pid = it.findtext("wp:post_id", namespaces=ns) or ""
    title = it.findtext("title") or ""
    link = it.findtext("link") or ""
    slug = it.findtext("wp:post_name", namespaces=ns) or ""
    pdate = (it.findtext("wp:post_date", namespaces=ns) or "")[:10]
    raw = it.findtext("content:encoded", namespaces=ns) or ""
    excerpt = it.findtext("excerpt:encoded", namespaces=ns) or ""
    icats = [c.attrib.get("nicename", "") for c in it.findall("category") if c.attrib.get("domain") == "category"]
    thumb_id = None
    for pm in it.findall("wp:postmeta", ns):
        if pm.findtext("wp:meta_key", namespaces=ns) == "_thumbnail_id":
            thumb_id = pm.findtext("wp:meta_value", namespaces=ns)
            break
    items_out.append({
        "id": pid,
        "type": ptype,
        "title": title,
        "link": link,
        "slug": slug,
        "date": pdate,
        "html": raw,
        "excerpt": excerpt,
        "cat": icats[0] if icats else ("PAGE" if ptype == "page" else "sin-categoria"),
        "thumbId": thumb_id,
    })

for it in items_out:
    it["thumbUrl"] = atts.get(it["thumbId"]) if it.get("thumbId") else None

print(json.dumps({"categories": cats, "items": items_out}, ensure_ascii=False))
`;

console.log("Parsing WordPress XML...");
const parsedRaw = execFileSync("python3", ["-c", pyScript, XML_PATH], {
  maxBuffer: 128 * 1024 * 1024,
  encoding: "utf8",
});
const { categories: wpCats, items } = JSON.parse(parsedRaw);
console.log(`Parsed ${items.length} published posts/pages and ${wpCats.length} categories.`);

if (items.length !== 471) {
  throw new Error(`Expected 471 published WP posts+pages, got ${items.length}`);
}

// 1. Exact keep_and_boost map (23 items: 4 base pages + 19 winning posts)
const KEEP_AND_BOOST = {
  "/": { hub: null, reason: "Portada principal del dominio (200 OK)" },
  "/aviso-legal/": { hub: null, reason: "Página legal obligatoria (200 OK)" },
  "/politica-de-cookies/": { hub: null, reason: "Página legal de cookies (200 OK)" },
  "/politica-privacidad/": { hub: null, reason: "Página legal de privacidad (200 OK)" },

  "/consolas/que-tipo-de-usb-es-compatible-con-ps4-2/": { hub: "consolas", reason: "URL #1 en GSC (20 clics, 2.802 imp., pos. 14.0) — mantener exacta 200 OK y potenciar CTR" },
  "/consolas/que-formato-necesita-un-disco-duro-para-ps4/": { hub: "consolas", reason: "URL #2 en GSC (8 clics, 1.771 imp., quick win formato PS4 pos. 9.3–13.6)" },
  "/consolas/que-tipo-de-discos-lee-ps4/": { hub: "consolas", reason: "URL #3 en GSC (8 clics, 727 imp., pos. 16.8)" },
  "/consolas/que-disco-duro-le-puedo-poner-a-mi-ps4/": { hub: "consolas", reason: "URL #5 en GSC (6 clics, 902 imp.) — guía maestra compatibilidad PS4" },
  "/consolas/que-formato-debe-tener-un-disco-duro-externo-para-ps4/": { hub: "consolas", reason: "5 clics y 1.224 imp. en GSC — enfocada en formateo paso a paso de HDD/SSD externo en PS4" },
  "/consolas/que-capacidad-de-disco-duro-interno-soporta-ps4/": { hub: "consolas", reason: "3 clics y 1.139 imp. en GSC — límites de capacidad interna/externa PS4" },
  "/consolas/como-es-el-disco-duro-de-un-play-4/": { hub: "consolas", reason: "3 clics y 735 imp. en GSC — especificaciones 2,5 pulgadas SATA de PS4" },
  "/consolas/que-formato-soporta-ps4/": { hub: "consolas", reason: "3 clics y 573 imp. en GSC (pos. 12.2) — formatos multimedia y USB soportados" },
  "/consolas/por-que-mi-ps4-no-reconoce-mi-usb/": { hub: "consolas", reason: "3 clics y 371 imp. en GSC — diagnóstico USB/HDD no reconocido en PS4" },
  "/consolas/cuantos-discos-duros-externos-puede-tener-un-ps4/": { hub: "consolas", reason: "2 clics y 393 imp. en GSC — gestión de múltiples discos externos en PS4" },
  "/consolas/que-tipo-de-usb-usa-el-mando-ps4/": { hub: "consolas", reason: "1 clic y 366 imp. en GSC (pos. 11.3) — cable Micro-USB datos vs carga DualShock 4" },
  "/consolas/que-pasa-si-se-dana-el-disco-duro-ps4/": { hub: "consolas", reason: "79 imp. pos. 18.6 — intención única de fallos y recuperación en PS4" },
  "/consolas/que-disco-duro-acepta-ps5/": { hub: "consolas", reason: "Guía base de compatibilidad PS5 USB 10Gbps y NVMe Gen 4" },
  "/consolas/que-es-mejor-hdd-o-ssd-para-ps4/": { hub: "consolas", reason: "Comparativa técnica tiempos de carga HDD vs SSD en PS4" },

  "/pc/donde-guardar-un-disco-duro-externo/": { hub: "hdd-externos", reason: "URL #4 en GSC (7 clics, 208 imp., pos. 19.1, CTR 3.37%) — mantener exacta 200 OK bajo hub HDD" },
  "/pc/donde-se-encuentra-el-disco-duro-de-la-computadora/": { hub: "formateo-y-soluciones", reason: "URL #6 en GSC (6 clics, 597 imp., pos. 16.2) — mantener exacta 200 OK bajo hub Diagnóstico" },
  "/pc/donde-veo-mi-disco-duro-en-mi-pc/": { hub: "formateo-y-soluciones", reason: "1 clic y 359 imp. en GSC — guía Administrador de Discos Windows/macOS" },
  "/pc/como-se-pone-un-disco-en-la-computadora/": { hub: "carcasas-y-docking", reason: "1 clic y 798 imp. en GSC — conexión externa USB/carcasa vs montaje interno SATA/M.2" },
  "/pc/que-durabilidad-tiene-un-disco-duro-externo/": { hub: "hdd-externos", reason: "1 clic y 110 imp. en GSC — guía maestra de vida útil TBW/MTBF y cuidados" },
};

// 2. Exact change_url_301 map (40 items: 1 page + 39 posts -> clean evergreen URLs in 7 silos)
const CHANGE_URL_301 = {
  "/hola-hablamos/": { dest: "/sobre-nosotros/", hub: null, reason: "Consolidar página personal a Sobre Nosotros y Metodología E-E-A-T" },

  "/resenas/maxone-disco-externo-portatil-ultra-delgado-de-2-5-pulgadas-la-mejor-opcion-para-almacenamiento-versatil/": { dest: "/hdd-externos/maxone-disco-duro-externo-portatil/", hub: "hdd-externos", reason: "Acortar slug de 107 caracteres en reseña con clic en GSC" },
  "/resenas/toshiba-canvio-basics-el-disco-externo-portatil-que-necesitas-para-almacenar-tus-datos/": { dest: "/hdd-externos/toshiba-canvio-basics-analisis/", hub: "hdd-externos", reason: "Slug comercial limpio para Toshiba Canvio Basics (381 imp.)" },
  "/resenas/descubre-el-wd-5tb-my-passport-el-disco-externo-portatil-que-necesitas/": { dest: "/hdd-externos/wd-my-passport-5tb-analisis/", hub: "hdd-externos", reason: "Slug comercial limpio para WD My Passport 5TB (162 imp.)" },
  "/resenas/descubre-el-disco-externo-seagate-de-2-tb-la-solucion-perfecta-para-tu-almacenamiento/": { dest: "/hdd-externos/seagate-expansion-2tb-analisis/", hub: "hdd-externos", reason: "Slug comercial limpio para Seagate 2TB (43 imp.)" },
  "/resenas/mini-disco-duro-portatil-lacie-rugged-usb-3-0-la-solucion-perfecta-para-tu-almacenamiento/": { dest: "/hdd-externos/lacie-rugged-mini-usb-3-0-analisis/", hub: "hdd-externos", reason: "Slug comercial limpio para LaCie Rugged Mini USB 3.0" },
  "/resenas/descubre-el-ssd-portatil-sandisk-extreme-de-2-tb-la-mejor-solucion-de-almacenamiento-externo/": { dest: "/ssd-externos/sandisk-extreme-2tb-ssd-portatil-analisis/", hub: "ssd-externos", reason: "Slug comercial limpio para SanDisk Extreme SSD 2TB" },

  "/pc/que-capacidad-tiene-que-tener-un-disco-duro-externo/": { dest: "/hdd-externos/que-capacidad-elegir-disco-duro-externo/", hub: "hdd-externos", reason: "1.645 imp. en GSC — migrar de /pc/ a hub HDD y absorber duplicados de capacidad" },
  "/pc/que-es-un-disco-duro-hdd-y-ssd/": { dest: "/ssd-externos/diferencias-hdd-vs-ssd-externo/", hub: "ssd-externos", reason: "1.035 imp. en GSC — guía maestra HDD vs SSD externo" },
  "/pc/cual-es-la-funcion-de-un-disco-duro-externo/": { dest: "/hdd-externos/que-es-un-disco-duro-externo-para-que-sirve/", hub: "hdd-externos", reason: "433 imp. en GSC — pilar maestro definición y usos del disco externo" },
  "/pc/cual-es-la-funcion-del-disco-duro-de-la-computadora/": { dest: "/formateo-y-soluciones/funcion-disco-duro-computadora/", hub: "formateo-y-soluciones", reason: "2 clics y 2.126 imp. — fusionar explicación técnica del disco duro" },
  "/pc/que-hay-que-tener-en-cuenta-al-comprar-un-disco-duro-externo/": { dest: "/hdd-externos/guia-compra-disco-duro-externo/", hub: "hdd-externos", reason: "114 imp. — quitar año 2023 y consolidar guía de compra" },
  "/pc/como-se-expulsa-un-disco-duro-externo/": { dest: "/formateo-y-soluciones/como-expulsar-disco-duro-externo-seguro/", hub: "formateo-y-soluciones", reason: "Migrar a hub Formateo y Soluciones con slug limpio" },
  "/pc/como-se-inicia-un-disco-duro-externo/": { dest: "/formateo-y-soluciones/como-inicializar-disco-duro-externo/", hub: "formateo-y-soluciones", reason: "Migrar guía GPT/MBR inicialización a hub Formateo y Soluciones" },
  "/pc/como-se-llama-el-cable-de-un-disco-duro-externo/": { dest: "/carcasas-y-docking/tipos-cable-usb-disco-duro-externo/", hub: "carcasas-y-docking", reason: "Migrar guía cables Micro-B/USB-C/USB4 a hub Carcasas y Docking" },
  "/pc/como-saber-si-mi-disco-duro-externo-ya-no-sirve/": { dest: "/formateo-y-soluciones/sintomas-disco-duro-externo-danado/", hub: "formateo-y-soluciones", reason: "Consolidar diagnóstico de fallos y S.M.A.R.T." },

  "/guias/discos-ssd-externos-para-estudiantes-mas-valorados-por-los-usuarios/": { dest: "/ssd-externos/mejores-ssd-externos-para-estudiantes/", hub: "ssd-externos", reason: "2 clics y 39 imp. pos. 13.1 — acortar slug y quitar año 2023" },
  "/guias/discos-ssd-externos-para-gamers-con-mejor-relacion-precio-capacidad/": { dest: "/consolas/mejores-ssd-externos-gaming-calidad-precio/", hub: "consolas", reason: "1 clic y 111 imp. — acortar slug bajo hub Consolas y Gaming" },
  "/guias/que-disco-usar-si-trabajas-con-archivos-muy-pesados/": { dest: "/mac-y-creadores/mejores-discos-externos-archivos-pesados/", hub: "mac-y-creadores", reason: "1 clic y 19 imp. pos. 16.5 — migrar a hub Mac y Creadores" },
  "/guias/discos-ssd-externos-para-usuarios-de-mac-mas-recomendados-por-expertos/": { dest: "/mac-y-creadores/mejores-ssd-externos-para-mac/", hub: "mac-y-creadores", reason: "64 imp. — consolidar cluster SSD para Mac en slug limpio" },
  "/guias/discos-ssd-externos-para-disenadores-graficos-mas-recomendados-por-expertos/": { dest: "/mac-y-creadores/mejores-ssd-externos-diseno-grafico/", hub: "mac-y-creadores", reason: "30 imp. pos. 9.5 — consolidar cluster diseñadores gráficos" },
  "/guias/mejores-opciones-de-discos-externos-para-edicion-de-video/": { dest: "/mac-y-creadores/mejores-discos-externos-edicion-video-4k/", hub: "mac-y-creadores", reason: "Slug evergreen sin año 2023 para edición 4K" },
  "/guias/mejores-discos-externos-para-almacenar-fotos-y-videos/": { dest: "/mac-y-creadores/mejores-discos-externos-fotos-y-videos/", hub: "mac-y-creadores", reason: "Slug evergreen sin año 2023 para fotografía y vídeo" },
  "/guias/comparativa-entre-discos-portatiles-de-1tb-y-2tb/": { dest: "/hdd-externos/disco-duro-externo-1tb-vs-2tb/", hub: "hdd-externos", reason: "Acortar slug comparativa 1TB vs 2TB" },
  "/guias/discos-recomendados-para-guardar-juegos-de-pc/": { dest: "/consolas/mejores-discos-externos-juegos-pc/", hub: "consolas", reason: "Migrar a hub Consolas y Gaming sin año 2023" },
  "/guias/que-disco-externo-comprar-para-copias-de-seguridad-seguras/": { dest: "/nas-y-backups/mejores-discos-externos-copias-de-seguridad/", hub: "nas-y-backups", reason: "Migrar a hub NAS y Backups sin año 2023" },
  "/guias/ventajas-de-los-discos-externos-con-conexion-usb-c/": { dest: "/ssd-externos/ventajas-discos-externos-usb-c/", hub: "ssd-externos", reason: "Migrar a hub SSD Externos con slug limpio" },

  "/problemas-y-soluciones/que-hacer-si-tu-disco-externo-no-aparece-en-la-pc/": { dest: "/formateo-y-soluciones/disco-duro-externo-no-aparece-en-pc/", hub: "formateo-y-soluciones", reason: "114 imp. — guía maestra disco externo no detectado en Windows" },
  "/problemas-y-soluciones/disco-externo-no-se-monta-en-mac-como-solucionarlo/": { dest: "/formateo-y-soluciones/disco-externo-no-se-monta-en-mac/", hub: "formateo-y-soluciones", reason: "Guía maestra disco externo no monta en macOS" },
  "/problemas-y-soluciones/disco-externo-aparece-como-formato-raw-pasos-para-recuperarlo/": { dest: "/formateo-y-soluciones/disco-duro-externo-formato-raw-solucion/", hub: "formateo-y-soluciones", reason: "Guía técnica recuperación formato RAW sin perder datos" },
  "/problemas-y-soluciones/solucion-al-mensaje-formatear-disco-antes-de-usarlo/": { dest: "/formateo-y-soluciones/error-formatear-disco-antes-de-usarlo/", hub: "formateo-y-soluciones", reason: "Pos. 6.5 en GSC — solución mensaje formatear disco" },
  "/problemas-y-soluciones/como-arreglar-disco-externo-que-suena-pero-no-se-detecta/": { dest: "/formateo-y-soluciones/disco-duro-externo-hace-ruido-no-detecta/", hub: "formateo-y-soluciones", reason: "Diagnóstico pitidos y clics de cabezal en HDD" },
  "/problemas-y-soluciones/error-de-acceso-denegado-al-abrir-disco-externo-que-hacer/": { dest: "/formateo-y-soluciones/error-acceso-denegado-disco-externo/", hub: "formateo-y-soluciones", reason: "Limpiar prefijo Título SEO y optimizar slug" },
  "/problemas-y-soluciones/mi-disco-externo-se-desconecta-solo-causas-y-solucion/": { dest: "/formateo-y-soluciones/disco-externo-se-desconecta-solo/", hub: "formateo-y-soluciones", reason: "Limpiar prefijo Título SEO y optimizar slug" },
  "/problemas-y-soluciones/como-recuperar-archivos-de-un-disco-externo-danado/": { dest: "/formateo-y-soluciones/recuperar-archivos-disco-externo-danado/", hub: "formateo-y-soluciones", reason: "Guía segura recuperación de datos en disco externo" },

  "/seguridad/como-cifrar-un-disco-externo-completo-paso-a-paso/": { dest: "/nas-y-backups/como-cifrar-disco-duro-externo-contrasena/", hub: "nas-y-backups", reason: "Guía maestra BitLocker, FileVault y VeraCrypt" },
  "/seguridad/como-hacer-una-copia-de-seguridad-automatica-en-disco-externo/": { dest: "/nas-y-backups/copia-seguridad-automatica-disco-externo/", hub: "nas-y-backups", reason: "Guía maestra copias automáticas Windows/Mac" },
  "/seguridad/discos-externos-con-cifrado-valen-la-pena/": { dest: "/nas-y-backups/discos-externos-cifrado-hardware-aes-256/", hub: "nas-y-backups", reason: "Análisis cifrado hardware AES-256 vs software" },

  "/trucos/consejos-para-usar-un-disco-externo-en-varios-dispositivos-sin-formatear/": { dest: "/formateo-y-soluciones/usar-disco-externo-mac-y-windows-sin-formatear/", hub: "formateo-y-soluciones", reason: "Guía exFAT cross-platform Mac + Windows" },
  "/trucos/formas-de-acelerar-la-transferencia-de-datos-en-discos-externos/": { dest: "/formateo-y-soluciones/acelerar-transferencia-datos-disco-externo/", hub: "formateo-y-soluciones", reason: "Optimización caché de escritura y puertos USB" },
};

// 3. Exact 1-hop merge_301 map (61 cannibalized URLs -> master surviving destinations)
const MERGE_301 = {
  // Consolas (24)
  "/consolas/que-tipo-de-usb-es-compatible-con-ps4/": { dest: "/consolas/que-tipo-de-usb-es-compatible-con-ps4-2/", reason: "Canibalización GSC usb compatible con ps4 (184 imp. vs 2.802 imp.)" },
  "/consolas/que-formato-de-disco-duro-lee-la-ps4/": { dest: "/consolas/que-formato-necesita-un-disco-duro-para-ps4/", reason: "Canibalización formato disco duro PS4 (1.315 imp.)" },
  "/consolas/que-formato-tiene-que-tener-un-usb-para-ps4/": { dest: "/consolas/que-formato-necesita-un-disco-duro-para-ps4/", reason: "Canibalización formato USB PS4 (84 imp.)" },
  "/consolas/como-formatear-un-disco-duro-externo-para-ps4/": { dest: "/consolas/que-formato-debe-tener-un-disco-duro-externo-para-ps4/", reason: "Fusión guía formatear disco externo en PS4" },
  "/consolas/que-discos-lee-la-ps4/": { dest: "/consolas/que-tipo-de-discos-lee-ps4/", reason: "Canibalización qué discos lee la PS4 (187 imp.)" },
  "/consolas/que-tipo-de-discos-lee-ps4-2/": { dest: "/consolas/que-tipo-de-discos-lee-ps4/", reason: "Duplicado sufijo -2 discos lee PS4 (62 imp.)" },
  "/consolas/como-funcionan-los-discos-de-ps4/": { dest: "/consolas/que-tipo-de-discos-lee-ps4/", reason: "Fusión funcionamiento discos PS4 (205 imp.)" },
  "/consolas/como-hacer-que-mi-ps4-lea-los-discos/": { dest: "/consolas/que-tipo-de-discos-lee-ps4/", reason: "Fusión lectura de discos PS4" },
  "/consolas/que-tipo-de-disco-duro-usan-los-ps4/": { dest: "/consolas/como-es-el-disco-duro-de-un-play-4/", reason: "Canibalización tipo disco duro PS4 (865 imp.)" },
  "/consolas/que-tipo-de-disco-duro-usa-el-ps4/": { dest: "/consolas/como-es-el-disco-duro-de-un-play-4/", reason: "Canibalización tipo disco duro PS4 (229 imp.)" },
  "/consolas/que-tipo-de-almacenamiento-usa-ps4/": { dest: "/consolas/como-es-el-disco-duro-de-un-play-4/", reason: "Fusión tipo almacenamiento PS4" },
  "/consolas/que-medida-de-disco-duro-interno-sirve-para-ps4/": { dest: "/consolas/como-es-el-disco-duro-de-un-play-4/", reason: "Fusión medida 2,5 pulgadas 9,5mm PS4" },
  "/consolas/cuanto-disco-duro-soporta-ps4/": { dest: "/consolas/que-capacidad-de-disco-duro-interno-soporta-ps4/", reason: "Canibalización capacidad PS4 (231 imp., título con backticks)" },
  "/consolas/que-capacidad-de-disco-duro-soporta-ps4/": { dest: "/consolas/que-capacidad-de-disco-duro-interno-soporta-ps4/", reason: "Fusión capacidad máxima PS4" },
  "/consolas/cuanto-espacio-tiene-la-play-4-slim/": { dest: "/consolas/que-capacidad-de-disco-duro-interno-soporta-ps4/", reason: "Fusión espacio PS4 Slim 500GB/1TB" },
  "/consolas/como-tener-mas-espacio-en-mi-play-4/": { dest: "/consolas/que-disco-duro-le-puedo-poner-a-mi-ps4/", reason: "Canibalización ampliar espacio Play 4 (137 imp.)" },
  "/consolas/como-hago-para-tener-mas-espacio-en-mi-playstation-4/": { dest: "/consolas/que-disco-duro-le-puedo-poner-a-mi-ps4/", reason: "Canibalización ampliar espacio PS4 (83 imp.)" },
  "/consolas/como-poner-mas-espacio-en-la-play-4/": { dest: "/consolas/que-disco-duro-le-puedo-poner-a-mi-ps4/", reason: "Canibalización poner más espacio Play 4" },
  "/consolas/que-disco-duros-externos-son-compatibles-con-ps4/": { dest: "/consolas/que-disco-duro-le-puedo-poner-a-mi-ps4/", reason: "Canibalización discos externos compatibles PS4 (85 imp.)" },
  "/consolas/que-disco-duro-es-bueno-para-ps4/": { dest: "/consolas/que-disco-duro-le-puedo-poner-a-mi-ps4/", reason: "Canibalización mejores discos PS4 2021 (41 imp.)" },
  "/consolas/como-saber-si-un-disco-duro-externo-sirve-para-ps4/": { dest: "/consolas/que-disco-duro-le-puedo-poner-a-mi-ps4/", reason: "Fusión requisitos compatibilidad USB 3.0 PS4" },
  "/consolas/que-pasa-si-le-cambio-el-disco-duro-a-mi-ps4/": { dest: "/consolas/que-disco-duro-le-puedo-poner-a-mi-ps4/", reason: "Fusión cambio disco duro PS4 (81 imp.)" },
  "/consolas/cuanto-cuesta-cambiar-el-disco-duro-en-ps4/": { dest: "/consolas/que-disco-duro-le-puedo-poner-a-mi-ps4/", reason: "Fusión precios cambio disco PS4" },
  "/consolas/cuanto-cuesta-un-disco-externo-para-ps4/": { dest: "/consolas/que-disco-duro-le-puedo-poner-a-mi-ps4/", reason: "Fusión precios disco externo PS4 2023" },

  // PC (22)
  "/pc/como-funciona-el-disco-duro-de-una-computadora/": { dest: "/formateo-y-soluciones/funcion-disco-duro-computadora/", reason: "Canibalización GSC 3.373 imp. pos. 73.2 fusionada en guía maestra" },
  "/pc/cual-es-la-capacidad-maxima-de-un-disco-duro-externo/": { dest: "/hdd-externos/que-capacidad-elegir-disco-duro-externo/", reason: "Canibalización GSC 1.165 imp. capacidad disco duro" },
  "/pc/que-es-un-1-tb/": { dest: "/hdd-externos/que-capacidad-elegir-disco-duro-externo/", reason: "Fusión equivalencia 1 TB real (931 GiB)" },
  "/pc/como-evitar-que-se-dane-un-disco-duro-externo/": { dest: "/pc/donde-guardar-un-disco-duro-externo/", reason: "Canibalización GSC cómo cuidar disco duro externo (252 imp.)" },
  "/pc/que-tiempo-dura-un-disco-duro-externo/": { dest: "/pc/que-durabilidad-tiene-un-disco-duro-externo/", reason: "Canibalización GSC durabilidad/vida útil disco externo (116 imp.)" },
  "/pc/cuando-se-malogra-un-disco-duro/": { dest: "/formateo-y-soluciones/sintomas-disco-duro-externo-danado/", reason: "Fusión síntomas de fallo de disco duro" },
  "/pc/que-pasa-si-se-dana-el-disco-duro-externo/": { dest: "/formateo-y-soluciones/sintomas-disco-duro-externo-danado/", reason: "Fusión diagnóstico daño disco externo" },
  "/pc/que-se-puede-hacer-con-un-disco-duro-externo/": { dest: "/hdd-externos/que-es-un-disco-duro-externo-para-que-sirve/", reason: "Canibalización GSC 377 imp. usos disco externo" },
  "/pc/que-es-un-disco-duro-externo/": { dest: "/hdd-externos/que-es-un-disco-duro-externo-para-que-sirve/", reason: "Canibalización GSC 86 imp. definición disco externo" },
  "/pc/que-es-el-disco-externo-y-para-que-sirve/": { dest: "/hdd-externos/que-es-un-disco-duro-externo-para-que-sirve/", reason: "Fusión definición y usos disco externo" },
  "/pc/como-funciona-un-disco-duro-externo/": { dest: "/hdd-externos/que-es-un-disco-duro-externo-para-que-sirve/", reason: "Fusión funcionamiento disco externo" },
  "/pc/como-se-llama-el-disco-duro-externo/": { dest: "/hdd-externos/que-es-un-disco-duro-externo-para-que-sirve/", reason: "Canibalización 1 clic 118 imp. identificación disco externo" },
  "/pc/que-se-almacena-en-un-disco-duro-externo/": { dest: "/hdd-externos/que-es-un-disco-duro-externo-para-que-sirve/", reason: "Fusión 1 clic 9 imp. qué se almacena" },
  "/pc/que-beneficios-tiene-un-disco-duro-externo/": { dest: "/hdd-externos/que-es-un-disco-duro-externo-para-que-sirve/", reason: "Fusión beneficios disco externo (72 imp.)" },
  "/pc/cuales-son-las-ventajas-de-utilizar-discos-duros-externos/": { dest: "/hdd-externos/que-es-un-disco-duro-externo-para-que-sirve/", reason: "Fusión ventajas disco externo (33 imp.)" },
  "/pc/cuando-se-debe-utilizar-un-disco-duro-externo/": { dest: "/hdd-externos/que-es-un-disco-duro-externo-para-que-sirve/", reason: "Fusión cuándo usar disco externo (39 imp.)" },
  "/pc/que-es-mejor-un-disco-externo-o-un-ssd/": { dest: "/ssd-externos/diferencias-hdd-vs-ssd-externo/", reason: "Canibalización HDD vs SSD externo" },
  "/pc/cuales-son-los-tipos-de-discos-duros/": { dest: "/ssd-externos/diferencias-hdd-vs-ssd-externo/", reason: "Fusión tipos de discos duros" },
  "/pc/cuantos-tipos-de-discos-duros-externos-hay/": { dest: "/ssd-externos/diferencias-hdd-vs-ssd-externo/", reason: "Fusión tipos de discos externos" },
  "/pc/que-disco-duro-externo-es-recomendable-comprar/": { dest: "/hdd-externos/guia-compra-disco-duro-externo/", reason: "Fusión guía compra disco externo" },
  "/pc/cual-es-el-disco-duro-externo/": { dest: "/hdd-externos/guia-compra-disco-duro-externo/", reason: "Fusión elección disco externo" },
  "/pc/como-hacer-funcionar-un-disco-duro-externo/": { dest: "/formateo-y-soluciones/como-inicializar-disco-duro-externo/", reason: "Fusión puesta en marcha disco nuevo" },

  // Guias (7)
  "/guias/disco-duro-vs-ssd-externo-cual-te-conviene-mas/": { dest: "/ssd-externos/diferencias-hdd-vs-ssd-externo/", reason: "Duplicado HDD vs SSD externo" },
  "/guias/discos-ideales-para-estudiantes-que-necesitan-espacio-portatil/": { dest: "/ssd-externos/mejores-ssd-externos-para-estudiantes/", reason: "Duplicado discos para estudiantes" },
  "/guias/ssd-externo-para-transferencias-rapidas-modelos-destacados/": { dest: "/ssd-externos/ventajas-discos-externos-usb-c/", reason: "Duplicado SSD transferencias rápidas 2023" },
  "/guias/discos-ssd-externos-para-usuarios-de-mac-mejores-opciones-por-velocidad-de-transferencia/": { dest: "/mac-y-creadores/mejores-ssd-externos-para-mac/", reason: "Canibalización SSD para Mac (20 imp.)" },
  "/guias/discos-ssd-externos-para-usuarios-de-mac-con-mejor-relacion-precio-capacidad/": { dest: "/mac-y-creadores/mejores-ssd-externos-para-mac/", reason: "Canibalización SSD para Mac (16 imp.)" },
  "/guias/discos-ssd-externos-para-disenadores-graficos-con-mejor-relacion-precio-capacidad/": { dest: "/mac-y-creadores/mejores-ssd-externos-diseno-grafico/", reason: "Canibalización SSD diseño gráfico (18 imp.)" },
  "/guias/discos-hdd-portatiles-para-disenadores-graficos-con-mejor-compatibilidad/": { dest: "/mac-y-creadores/mejores-ssd-externos-diseno-grafico/", reason: "Canibalización discos diseño gráfico (28 imp.)" },

  // Problemas y soluciones (5)
  "/problemas-y-soluciones/disco-externo-que-no-aparece-en-discos-ssd-externos-como-verificar-si-el-puerto-usb-falla/": { dest: "/formateo-y-soluciones/disco-duro-externo-no-aparece-en-pc/", reason: "Canibalización disco no aparece USB (43 imp.)" },
  "/problemas-y-soluciones/disco-externo-que-no-aparece-en-discos-con-conexion-usb-c-como-solucionarlo-paso-a-paso/": { dest: "/formateo-y-soluciones/disco-duro-externo-no-aparece-en-pc/", reason: "Canibalización disco no aparece USB-C (22 imp.)" },
  "/problemas-y-soluciones/disco-externo-que-no-aparece-en-discos-con-conexion-usb-c-cuando-es-momento-de-reemplazarlo/": { dest: "/formateo-y-soluciones/disco-duro-externo-no-aparece-en-pc/", reason: "Canibalización disco no aparece USB-C (18 imp.)" },
  "/problemas-y-soluciones/disco-externo-que-no-aparece-en-discos-portatiles-hdd-que-hacer-si-el-disco-sigue-sin-responder/": { dest: "/formateo-y-soluciones/disco-duro-externo-no-aparece-en-pc/", reason: "Canibalización HDD no responde (18 imp.)" },
  "/problemas-y-soluciones/disco-externo-que-no-aparece-en-discos-con-conexion-usb-c-soluciones-caseras-que-funcionan/": { dest: "/formateo-y-soluciones/disco-duro-externo-no-aparece-en-pc/", reason: "Canibalización disco no aparece USB-C (17 imp.)" },

  // Seguridad (2)
  "/seguridad/como-proteger-tus-archivos-con-contrasena-en-discos-ssd-externos/": { dest: "/nas-y-backups/como-cifrar-disco-duro-externo-contrasena/", reason: "Canibalización contraseña SSD externos (37 imp.)" },
  "/seguridad/como-proteger-tus-archivos-con-contrasena-usando-discos-con-cifrado-por-hardware/": { dest: "/nas-y-backups/discos-externos-cifrado-hardware-aes-256/", reason: "Canibalización cifrado hardware" },

  // Trucos (1)
  "/trucos/como-evitar-la-perdida-de-archivos-al-desconectar-tu-disco-externo/": { dest: "/formateo-y-soluciones/como-expulsar-disco-duro-externo-seguro/", reason: "Fusión extracción segura de disco externo" },
};

const MATRIX_PREFIXES = [
  "discos-hdd-portatiles-para-",
  "discos-ssd-externos-para-",
  "discos-con-cifrado-para-",
  "disco-externo-que-no-aparece-",
  "disco-externo-que-no-se-detecta-",
  "como-proteger-tus-archivos-con-contrasena-",
  "como-proteger-archivos-importantes-",
  "trucos-para-mover-datos-sin-perder-estructura-",
];

const HUB_FALLBACK = {
  consolas: "/consolas/",
  pc: "/hdd-externos/",
  resenas: "/ssd-externos/",
  guias: "/ssd-externos/",
  "problemas-y-soluciones": "/formateo-y-soluciones/",
  seguridad: "/nas-y-backups/",
  trucos: "/formateo-y-soluciones/",
  "sin-categoria": "/ssd-externos/",
};

// CTR-boosted SEO Titles & Meta Descriptions for top GSC Quick Wins & key pillars
const SEO_OVERRIDES = {
  "/consolas/que-tipo-de-usb-es-compatible-con-ps4-2/": {
    seoTitle: "Qué Tipo de USB es Compatible con PS4 (3.0, exFAT y Límites)",
    metaDescription: "Guía técnica de compatibilidad USB para PS4: requisitos USB 3.0 o superior, capacidad de 250 GB a 8 TB, formato exFAT/FAT32 y mejores discos externos.",
    quickAnswer: "La PS4 es compatible con unidades USB 3.0 o superior (USB 3.1/3.2 Gen 1 y Gen 2) de entre 250 GB y 8 TB para Almacenamiento Ampliado de juegos, y con memorias USB 2.0/3.0 en formato exFAT o FAT32 para capturas, copias de seguridad y música.",
  },
  "/consolas/que-formato-necesita-un-disco-duro-para-ps4/": {
    seoTitle: "Qué Formato Necesita un Disco Duro o USB para PS4 (exFAT vs FAT32)",
    metaDescription: "Descubre el formato exacto que acepta PS4: exFAT y FAT32 para multimedia/backups, o Almacenamiento Ampliado nativo de Sony para instalar juegos.",
    quickAnswer: "Para fotos, vídeos, actualizaciones y respaldos desde PC, un USB o disco externo para PS4 debe estar en formato exFAT (recomendado para archivos mayores de 4 GB) o FAT32. Para instalar y ejecutar juegos, debes formatearlo directamente desde la PS4 como Almacenamiento Ampliado.",
  },
  "/consolas/que-formato-debe-tener-un-disco-duro-externo-para-ps4/": {
    seoTitle: "Cómo Formatear un Disco Duro Externo para PS4 Paso a Paso",
    metaDescription: "Tutorial completo para formatear un disco externo en PS4 como Almacenamiento Ampliado o en exFAT desde Windows y Mac sin errores de lectura.",
    quickAnswer: "Conecta un disco duro externo USB 3.0 (250 GB a 8 TB) directamente a un puerto USB de la PS4, abre Ajustes > Dispositivos > Dispositivos de almacenamiento USB, selecciona la unidad y pulsa Formatear como almacenamiento ampliado; el proceso tarda menos de 30 segundos.",
  },
  "/consolas/que-capacidad-de-disco-duro-interno-soporta-ps4/": {
    seoTitle: "Cuánta Capacidad de Disco Duro Soporta PS4 (Interno y Externo)",
    metaDescription: "Límites reales de almacenamiento en PS4 Fat, Slim y Pro: hasta 2 TB–4 TB internos de 2,5 pulgadas (9,5 mm) y hasta 8 TB por disco externo USB 3.0.",
    quickAnswer: "Una PS4 soporta oficialmente discos duros internos SATA de 2,5 pulgadas y máximo 9,5 mm de grosor hasta 2 TB–4 TB (SSD o HDD), y discos externos USB 3.0 de entre 250 GB y 8 TB como Almacenamiento Ampliado.",
  },
  "/consolas/que-disco-duro-le-puedo-poner-a-mi-ps4/": {
    seoTitle: "Qué Disco Duro Poner a PS4: Mejores HDD y SSD Compatibles",
    metaDescription: "Requisitos exactos y mejores discos duros externos USB 3.0 e internos SATA 2,5 pulgadas para ampliar espacio y acelerar cargas en PlayStation 4.",
    quickAnswer: "Puedes ampliar una PS4 con cualquier disco externo USB 3.0 de 250 GB a 8 TB (como WD Elements, Seagate Expansion o un SSD Samsung T7 para cargas más rápidas) o sustituir el disco interno por un SSD SATA de 2,5 pulgadas de hasta 9,5 mm de espesor.",
  },
  "/pc/donde-guardar-un-disco-duro-externo/": {
    seoTitle: "Dónde Guardar un Disco Duro Externo para Evitar Fallos y Daños",
    metaDescription: "Guía práctica de conservación: temperatura ideal, humedad, protección magnética, fundas rígidas EVA y cada cuánto conectar un HDD o SSD archivado.",
    quickAnswer: "Guarda tu disco duro externo dentro de una funda rígida EVA antiestática, en posición horizontal, en un lugar seco entre 15 °C y 25 °C con humedad por debajo del 55%, lejos de imanes potentes, radiadores y luz solar directa.",
  },
  "/pc/donde-se-encuentra-el-disco-duro-de-la-computadora/": {
    seoTitle: "Dónde Está el Disco Duro en una Computadora (PC y Laptop)",
    metaDescription: "Aprende a ubicar físicamente y en Windows/macOS el disco duro interno o SSD M.2 de tu PC de escritorio o portátil y cómo conectarlo por USB.",
    quickAnswer: "En un PC de escritorio el disco duro de 3,5 pulgadas se ubica en las bahías frontales del chasis (conectado por SATA) y los SSD M.2 sobre la placa base; en portátiles está bajo la tapa inferior. En software, lo ves en Administración de discos (Win + X).",
  },
  "/hdd-externos/que-capacidad-elegir-disco-duro-externo/": {
    seoTitle: "Qué Capacidad de Disco Duro Externo Elegir: 1TB, 2TB, 4TB u 8TB",
    metaDescription: "Equivalencia real en fotos, vídeos 4K y juegos para elegir entre 1 TB, 2 TB, 4 TB, 5 TB u 8 TB+ y cuál es la capacidad máxima comercial actual.",
    quickAnswer: "Para documentos y fotos cotidianas basta 1 TB o 2 TB; para edición de vídeo 4K, consolas PS5/PS4 o copias de seguridad familiares conviene 4 TB a 5 TB portátiles o 8 TB a 24 TB de sobremesa (el máximo actual en HDD externos de una sola bahía).",
  },
  "/ssd-externos/diferencias-hdd-vs-ssd-externo/": {
    seoTitle: "Disco Duro HDD vs SSD Externo: Diferencias Reales de Velocidad",
    metaDescription: "Comparativa técnica HDD magnético vs SSD NVMe externo: velocidades MB/s reales, resistencia a golpes, vida útil, precio por TB y cuál elegir.",
    quickAnswer: "Un SSD externo NVMe ofrece entre 500 y 3.800 MB/s reales sin partes móviles ni riesgo ante golpes, ideal para editar vídeo o trabajar directo; un HDD externo ofrece 110–180 MB/s a un tercio del coste por TB, ideal para copias masivas de 2 TB a 24 TB.",
  },
  "/formateo-y-soluciones/disco-duro-externo-no-aparece-en-pc/": {
    seoTitle: "Disco Duro Externo No Aparece en PC: 7 Soluciones Paso a Paso",
    metaDescription: "Resuelve cuando Windows 11/10 no detecta tu disco externo: asignar letra de unidad, inicializar GPT, cambiar cable USB y rescatar partición RAW.",
    quickAnswer: "Si tu disco externo enciende pero no aparece en el Explorador, pulsa Win + X > Administración de discos: en el 80% de los casos solo falta asignar una letra de unidad, inicializarlo en GPT o probar un puerto USB trasero directo a la placa base.",
  },
};

function cleanTitle(raw) {
  let t = (raw || "")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#8220;|&#8221;/g, '"')
    .replace(/&#8217;|&#8216;/g, "'")
    .replace(/&#038;|&amp;/g, "&")
    .replace(/^\s*(?:Title>|Título SEO sugerido:|Título SEO:)\s*/i, "")
    .replace(/^["'`]+|["'`]+$/g, "")
    .replace(/\s*[-–|]\s*Disco Externo.*$/i, "")
    .replace(/\b(2021|2022|2023)\b/g, "")
    .replace(/\s*:\s*$/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return t || "Guía Técnica de Almacenamiento Externo";
}

function buildSeoTitle(title) {
  let base = cleanTitle(title)
    .replace(/\s*\|\s*Guía Completa$/i, "")
    .replace(/^Guía (Completa|Definitiva|Esencial|Práctica):\s*/i, "")
    .replace(/^Descubre\s+(el|la|los|las|qué|cómo|cuánto|dónde)\s+/i, (_, w) => w[0].toUpperCase() + w.slice(1) + " ")
    .replace(/:\s*Guía (Completa|Paso a Paso|Definitiva|Esencial|Práctica)$/i, "")
    .trim();
  if (base.length > 58) {
    base = base.slice(0, 57).replace(/\s+\S*$/, "").replace(/[:,\-–|]+$/, "").trim();
  }
  return base;
}

function stripTags(html) {
  return (html || "")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\[\/?[^\]]+\]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getContextualTechTable(hub, title) {
  const low = `${hub} ${title}`.toLowerCase();
  if (/ps4|ps5|play|consola|xbox|juego/.test(low)) {
    return `<table><thead><tr><th>Parámetro</th><th>PS4 (USB 3.0)</th><th>PS5 (USB 10 Gbps / M.2)</th><th>Recomendación Práctica</th></tr></thead><tbody><tr><td>Interfaz mínima</td><td>USB 3.0 (5 Gbps)</td><td>SuperSpeed USB 10 Gbps / PCIe 4.0 M.2</td><td>Cable directo sin hubs USB intermedios</td></tr><tr><td>Capacidad soportada</td><td>250 GB a 8 TB</td><td>250 GB a 8 TB (USB) · hasta 8 TB M.2</td><td>2 TB SSD o 4 TB HDD para biblioteca extensa</td></tr><tr><td>Formato para juegos</td><td>Almacenamiento Ampliado (cifrado)</td><td>Almacenamiento Ampliado (ejecuta PS4, archiva PS5)</td><td>Formatear directamente desde Ajustes de la consola</td></tr><tr><td>Formato multimedia/backup</td><td>exFAT (recomendado) o FAT32</td><td>exFAT o FAT32</td><td>exFAT evita el límite de 4 GB por archivo</td></tr></tbody></table>`;
  }
  if (/formato|raw|mac|windows|aparece|monta|inicializar|expulsar|ruido|denegado|desconecta/.test(low)) {
    return `<table><thead><tr><th>Sistema de Archivos</th><th>Windows</th><th>macOS</th><th>PS4 / PS5 / Smart TV</th><th>Tamaño Máx. Archivo</th></tr></thead><tbody><tr><td>exFAT</td><td>Lectura y escritura</td><td>Lectura y escritura</td><td>Compatible (multimedia/backup)</td><td>Sin límite práctico (16 EiB)</td></tr><tr><td>NTFS</td><td>Nativo (con permisos)</td><td>Solo lectura nativa</td><td>Smart TV (no PS4/PS5)</td><td>16 TB+</td></tr><tr><td>APFS / HFS+</td><td>Requiere software tercero</td><td>Nativo (Time Machine)</td><td>No compatible</td><td>8 EiB</td></tr><tr><td>FAT32</td><td>Lectura y escritura</td><td>Lectura y escritura</td><td>Máxima compatibilidad</td><td>4 GB por archivo</td></tr></tbody></table>`;
  }
  if (/cifra|contrasena|backup|copia|seguridad|nas/.test(low)) {
    return `<table><thead><tr><th>Capa de Protección</th><th>Tecnología Recomendada</th><th>Impacto en Velocidad</th><th>Escenario Ideal</th></tr></thead><tbody><tr><td>Cifrado Hardware</td><td>AES-256 XTS integrado en controlador</td><td>0% penalización CPU</td><td>SSD portátiles profesionales y viajes</td></tr><tr><td>Cifrado Software</td><td>BitLocker (Win) / FileVault (Mac) / VeraCrypt</td><td>3–8% en equipos modernos</td><td>Discos multiplataforma o archivos confidenciales</td></tr><tr><td>Estrategia 3-2-1</td><td>3 copias · 2 soportes · 1 fuera de casa</td><td>Automatizable incremental</td><td>Fotografía, contabilidad y archivos irremplazables</td></tr></tbody></table>`;
  }
  if (/cable|carcasa|dock|pone|computadora/.test(low)) {
    return `<table><thead><tr><th>Estándar USB / Bus</th><th>Ancho de Banda Teórico</th><th>Velocidad Real Típica</th><th>Uso Recomendado</th></tr></thead><tbody><tr><td>USB 3.2 Gen 1 (USB 3.0)</td><td>5 Gbps</td><td>420–460 MB/s (HDD: 120–160 MB/s)</td><td>Discos duros HDD portátiles y copias generales</td></tr><tr><td>USB 3.2 Gen 2</td><td>10 Gbps</td><td>950–1.050 MB/s</td><td>SSD externos portátiles (Samsung T7, SanDisk Extreme)</td></tr><tr><td>USB 3.2 Gen 2x2</td><td>20 Gbps</td><td>1.800–2.000 MB/s (requiere puerto 2x2)</td><td>Edición 4K en PC Windows con controlador nativo</td></tr><tr><td>USB4 / Thunderbolt 4</td><td>40 Gbps</td><td>2.800–3.800 MB/s</td><td>Carcasas NVMe M.2 pro y edición ProRes/RAW en Mac</td></tr></tbody></table>`;
  }
  return `<table><thead><tr><th>Tecnología Externa</th><th>Velocidad Real Secuencial</th><th>Capacidades Habituales</th><th>Resistencia Física</th><th>Coste por TB</th></tr></thead><tbody><tr><td>SSD Externo NVMe USB-C (10–20 Gbps)</td><td>950 – 2.000 MB/s</td><td>500 GB a 4 TB</td><td>Alta (sin partes móviles, opciones IP65)</td><td>Medio-Alto</td></tr><tr><td>SSD Externo USB4 / Thunderbolt 4</td><td>2.800 – 3.800 MB/s</td><td>1 TB a 8 TB</td><td>Muy alta (chasis aluminio disipador)</td><td>Alto</td></tr><tr><td>HDD Portátil 2,5" USB 3.0</td><td>110 – 150 MB/s</td><td>1 TB a 5 TB</td><td>Sensible a golpes en funcionamiento</td><td>Bajo</td></tr><tr><td>HDD Sobremesa 3,5" (CMR)</td><td>170 – 260 MB/s</td><td>8 TB a 24 TB</td><td>Estacionario con fuente externa</td><td>Muy Bajo</td></tr></tbody></table>`;
}

function getContextualProducts(hub, title) {
  const low = `${hub} ${title}`.toLowerCase();
  if (/toshiba|canvio/.test(low)) {
    return [
      {
        name: "Toshiba Canvio Basics 2 TB USB 3.2 Gen 1",
        badge: "🏆 Mejor HDD Económico",
        queryES: "Toshiba Canvio Basics 2TB disco duro externo USB 3.0",
        queryUS: "Toshiba Canvio Basics 2TB Portable External Hard Drive",
        specs: { Capacidad: "1 TB / 2 TB / 4 TB", Interfaz: "USB 3.2 Gen 1 (5 Gbps)", Velocidad: "Hasta 135 MB/s", Formato: "NTFS (reformateable exFAT)" },
        idealFor: "Copias de seguridad económicas Plug & Play en Windows y consolas",
        summary: "El HDD portátil más directo de Toshiba: sin software preinstalado intrusivo, formato compacto mate y gran estabilidad en transferencia secuencial.",
        pros: ["Excelente precio por terabyte en 2 TB y 4 TB", "Plug & Play inmediato sin bloatware", "Muy silencioso y de bajo consumo por bus USB"],
        cons: ["Carcasa plástica sin protección IP frente a golpes", "Incluye cable USB Micro-B a USB-A (sin USB-C nativo)"],
      },
      {
        name: "WD Elements Portable 2 TB / 4 TB USB 3.0",
        badge: "⚖️ Alternativa Directa",
        queryES: "WD Elements 2TB disco duro externo portatil USB 3.0",
        queryUS: "WD 2TB Elements Portable External Hard Drive USB 3.0",
        specs: { Capacidad: "1 TB a 5 TB", Interfaz: "USB 3.0 (5 Gbps)", Velocidad: "120–140 MB/s", Garantia: "2 años" },
        idealFor: "Respaldos periódicos y bibliotecas multimedia portátiles",
        summary: "Competidor directo del Canvio Basics con chasis compacto, buena fiabilidad histórica y disponibilidad hasta 5 TB en formato de 2,5 pulgadas.",
        pros: ["Disponible hasta 5 TB sin alimentación externa", "Compatible con PC, Mac y PS4/PS5 tras formateo"],
        cons: ["Velocidad mecánica limitada frente a un SSD portátil"],
      },
    ];
  }
  if (/sandisk|extreme|ssd|mac|video|creador|estudiante|diseno/.test(low)) {
    return [
      {
        name: "Samsung T7 Shield 2 TB SSD Externo USB 3.2 Gen 2 (IP65)",
        badge: "🏆 Equilibrio Velocidad + Protección",
        queryES: "Samsung T7 Shield 2TB SSD externo USB-C IP65",
        queryUS: "Samsung T7 Shield 2TB Portable SSD USB 3.2 Gen 2 IP65",
        specs: { Velocidad: "Hasta 1.050 MB/s lectura / 1.000 MB/s escritura", Proteccion: "IP65 agua/polvo + caídas 3 m", Interfaz: "USB-C 10 Gbps", Cifrado: "AES 256-bit hardware" },
        idealFor: "MacBook, Windows, fotógrafos, estudiantes y consolas que buscan rendimiento sostenido",
        summary: "Referencia del segmento de 10 Gbps gracias a su excelente disipación térmica que mantiene escrituras sostenidas estables incluso en copias de cientos de GB.",
        pros: ["Velocidad sostenida muy superior a modelos sin control térmico", "Resistencia IP65 y recubrimiento de goma antideslizante", "Incluye cables USB-C a USB-C y USB-C a USB-A"],
        cons: ["No supera los 1.050 MB/s en puertos 20 Gbps/USB4"],
      },
      {
        name: "Crucial X9 Pro 2 TB SSD Portátil USB-C",
        badge: "⚡ Compacto Profesional",
        queryES: "Crucial X9 Pro 2TB SSD externo portatil USB-C",
        queryUS: "Crucial X9 Pro 2TB Portable SSD USB-C",
        specs: { Velocidad: "Hasta 1.050 MB/s", Proteccion: "IP55 + chasis aluminio", Peso: "38 g", Garantia: "5 años" },
        idealFor: "Creadores en movimiento, usuarios de Mac y portátiles ultradelgados",
        summary: "Uno de los SSD externos con memoria Micron TLC más compactos y rápidos de forma sostenida, con 5 años de garantía y formato de bolsillo.",
        pros: ["Chasis de aluminio anodizado de solo 38 gramos", "5 años de garantía limitada", "Rendimiento sostenido sólido sin caídas bruscas"],
        cons: ["No incluye adaptador USB-A en la caja base"],
      },
    ];
  }
  if (/ps4|ps5|play|consola|gamer|juego/.test(low)) {
    return [
      {
        name: "WD_BLACK P10 Game Drive 4 TB / 5 TB USB 3.2",
        badge: "🎮 Especial Gaming PS4/PS5/Xbox",
        queryES: "WD BLACK P10 Game Drive 4TB disco externo PS4 PS5",
        queryUS: "WD_BLACK 4TB P10 Game Drive Portable External Hard Drive",
        specs: { Capacidad: "2 TB / 4 TB / 5 TB", Interfaz: "USB 3.2 Gen 1 (5 Gbps)", Velocidad: "Hasta 130–140 MB/s", Carcasa: "Tapa metálica reforzada" },
        idealFor: "Guardar decenas de juegos en PS4, archivar títulos de PS5 y ampliar Xbox",
        summary: "Diseñado específicamente para consolas con cubierta superior metálica de mejor disipación y compatibilidad Plug & Play con Almacenamiento Ampliado.",
        pros: ["Hasta 5 TB para almacenar más de 100 juegos", "Chasis robusto con estética gaming", "3 años de garantía oficial"],
        cons: ["Tiempos de carga de HDD mecánico frente a un SSD USB-C"],
      },
      {
        name: "Samsung T7 1 TB / 2 TB SSD Externo USB-C",
        badge: "⚡ Cargas hasta 3x Más Rápidas",
        queryES: "Samsung T7 2TB SSD externo USB-C PS4 PS5",
        queryUS: "Samsung T7 2TB Portable SSD USB 3.2 Gen 2",
        specs: { Velocidad: "Hasta 1.050 MB/s", Interfaz: "USB 3.2 Gen 2 (retrocompatible USB 3.0)", Peso: "58 g", Compatibilidad: "PS4, PS5, Xbox, PC, Mac" },
        idealFor: "Reducir drásticamente pantallas de carga en juegos de PS4 y transferencias rápidas en PS5",
        summary: "Reduce los tiempos de carga en PS4 y PS4 Pro entre un 40% y un 65% frente al HDD interno de serie, aprovechando al máximo el bus USB 3.0/3.2.",
        pros: ["Reducción inmediata de tiempos de carga en juegos pesados", "Totalmente silencioso y frío", "Compatible directo con puertos USB-A y USB-C"],
        cons: ["Mayor coste por TB que un HDD de 4 TB"],
      },
    ];
  }
  if (/cifra|backup|nas|seguridad/.test(low)) {
    return [
      {
        name: "WD My Passport 4 TB / 5 TB con Cifrado Hardware AES-256",
        badge: "🛡️ Backup + Cifrado AES-256",
        queryES: "WD My Passport 4TB disco duro externo cifrado AES 256",
        queryUS: "WD 4TB My Passport Portable External Hard Drive AES 256",
        specs: { Capacidad: "1 TB a 6 TB", Cifrado: "Hardware AES 256-bit + contraseña", Interfaz: "USB 3.2 Gen 1", Garantia: "3 años" },
        idealFor: "Copias de seguridad automáticas protegidas por contraseña en Windows y macOS",
        summary: "Combina gran capacidad portátil con cifrado por hardware AES de 256 bits y software de respaldo programado para proteger documentos sensibles.",
        pros: ["Cifrado hardware AES-256 sin ralentizar el equipo", "Software de backup automático incluido", "3 años de garantía"],
        cons: ["Requiere no extraviar la contraseña (no hay recuperación remota)"],
      },
      {
        name: "Synology DiskStation DS223j / DS224+ (NAS 2 Bahías)",
        badge: "🏠 Respaldo en Red 24/7",
        queryES: "Synology DiskStation NAS 2 bahias copias seguridad",
        queryUS: "Synology 2-Bay DiskStation NAS",
        specs: { Bahias: "2 bahías SATA 3,5\"/2,5\"", RAID: "SHR / RAID 1 espejo", Red: "Gigabit Ethernet", Sistema: "Synology DSM" },
        idealFor: "Centralizar copias automáticas de varios ordenadores, móviles y fotos en casa u oficina",
        summary: "Permite automatizar backups locales con redundancia RAID 1 para que el fallo de un disco duro no implique pérdida de archivos.",
        pros: ["Redundancia real en espejo (RAID 1 / SHR)", "Acceso seguro desde cualquier dispositivo"],
        cons: ["Los discos duros CMR para NAS se compran por separado"],
      },
    ];
  }
  if (/cable|carcasa|dock|pone/.test(low)) {
    return [
      {
        name: "UGREEN Carcasa SSD M.2 NVMe USB-C 10 Gbps (Aluminio)",
        badge: "🔌 Carcasa NVMe Recomendada",
        queryES: "UGREEN carcasa SSD M.2 NVMe USB-C 10Gbps aluminio",
        queryUS: "UGREEN M.2 NVMe SSD Enclosure 10Gbps USB-C Aluminum",
        specs: { Interfaz: "USB 3.2 Gen 2 (10 Gbps)", Formatos: "M.2 2230/2242/2260/2280", Controlador: "RTL9210B con UASP y TRIM", Disipacion: "Aluminio + almohadilla térmica" },
        idealFor: "Convertir un SSD M.2 NVMe interno en una unidad externa ultrarrápida sin herramientas",
        summary: "Montaje tool-free con almohadilla térmica incluida, soporte UASP/TRIM y funda de silicona para aprovechar SSD NVMe de hasta 4 TB.",
        pros: ["Instalación sin tornillos en 30 segundos", "Soporta UASP y TRIM para mantener velocidad estable", "Incluye cables USB-C y USB-A"],
        cons: ["Limitada a ~1.000 MB/s (para 3.500 MB/s se necesita carcasa USB4)"],
      },
      {
        name: "Cable USB-C a USB-C Certificado USB4 40 Gbps (100W/240W)",
        badge: "⚡ Cable Alta Velocidad",
        queryES: "cable USB-C USB4 40Gbps datos SSD externo",
        queryUS: "USB4 Cable 40Gbps certified external SSD data cable",
        specs: { Velocidad: "Hasta 40 Gbps", Energia: "Hasta 240W PD", Chip: "E-Marker certificado", Longitud: "0,5 m a 1 m" },
        idealFor: "Evitar desconexiones y cuellos de botella en SSD externos de 10, 20 y 40 Gbps",
        summary: "Un cable barato de carga USB 2.0 limita tu SSD a 40 MB/s; un cable con chip E-Marker USB4 garantiza el ancho de banda completo y estabilidad eléctrica.",
        pros: ["Retrocompatible con USB 3.2, USB4 y Thunderbolt 3/4", "Elimina cortes por caída de voltaje"],
        cons: ["No conviene superar 1 metro en pasivo para 40 Gbps"],
      },
    ];
  }
  return [
    {
      name: "WD Elements Portable 2 TB / 4 TB USB 3.0",
      badge: "🏆 Superventas Fiable",
      queryES: "WD Elements 2TB disco duro externo portatil USB 3.0",
      queryUS: "WD 2TB Elements Portable External Hard Drive USB 3.0",
      specs: { Capacidad: "1 TB / 2 TB / 4 TB / 5 TB", Interfaz: "USB 3.0 (5 Gbps)", Velocidad: "120–140 MB/s", Alimentacion: "Bus USB (sin enchufe)" },
      idealFor: "Copias de seguridad domésticas, bibliotecas de fotos y almacenamiento general",
      summary: "Uno de los discos duros externos más probados del mercado por su relación capacidad/precio y facilidad de uso en PC, Mac y consolas.",
      pros: ["Excelente coste por TB", "Compacto y sin adaptador de corriente", "Amplia disponibilidad de capacidades"],
      cons: ["Más sensible a golpes que un SSD portátil"],
    },
    {
      name: "Samsung T7 Shield 1 TB / 2 TB SSD Externo USB-C",
      badge: "⚡ Alternativa Ultrarrápida SSD",
      queryES: "Samsung T7 Shield 2TB SSD externo USB-C IP65",
      queryUS: "Samsung T7 Shield 2TB Portable SSD USB 3.2 Gen 2",
      specs: { Velocidad: "Hasta 1.050 MB/s", Proteccion: "IP65 + caídas 3 m", Interfaz: "USB-C 10 Gbps", Cifrado: "AES-256 hardware" },
      idealFor: "Quienes priorizan velocidad 8x superior, silencio total y resistencia en movilidad",
      summary: "Multiplica por 7 la velocidad de cualquier HDD mecánico portátil y resiste salpicaduras, polvo y caídas accidentales.",
      pros: ["Sin partes móviles ni riesgo de daño de cabezales", "Escritura sostenida estable", "Compatible nativo con PC, Mac, consolas e iPhone Pro"],
      cons: ["Precio por TB superior al de un HDD tradicional"],
    },
  ];
}

function getContextualFaqs(hub, title) {
  const clean = cleanTitle(title);
  if (hub === "consolas") {
    return [
      { q: "¿Puedo conectar el disco duro externo a la PS4 o PS5 usando un hub USB?", a: "No. Tanto PS4 como PS5 exigen conectar el disco duro externo de Almacenamiento Ampliado directamente a un puerto USB de la consola para evitar caídas de voltaje y desconexiones durante la escritura." },
      { q: "¿Qué formato de archivos debo usar si quiero guardar vídeos o copias de seguridad?", a: "Usa exFAT para evitar la limitación de 4 GB por archivo de FAT32. En cambio, para instalar videojuegos debes formatear la unidad desde el menú de Ajustes de la consola." },
      { q: "¿Vale la pena poner un SSD externo en lugar de un HDD en consola?", a: "Sí si buscas recortar entre un 40% y un 65% los tiempos de carga en juegos de PS4 o transferir títulos archivados de PS5 en minutos en lugar de esperar decenas de minutos." },
    ];
  }
  if (hub === "formateo-y-soluciones") {
    return [
      { q: "¿Formatear el disco duro externo borra todos mis archivos?", a: "Sí. Antes de formatear o cambiar de NTFS a exFAT/APFS, respalda tus datos o utiliza herramientas de recuperación no destructivas si la unidad aparece en formato RAW." },
      { q: "¿Por qué un disco externo enciende la luz LED pero no aparece en Windows o Mac?", a: "Suele deberse a falta de letra de unidad asignada, tabla de particiones sin inicializar (GPT), formato incompatible (NTFS/APFS) o un cable USB defectuoso que entrega energía pero no datos." },
      { q: "¿Es seguro desconectar el disco externo sin expulsarlo desde el sistema?", a: "No es recomendable, especialmente si tienes caché de escritura habilitada o el archivo aún se está escribiendo; usar Expulsar con seguridad evita corrupción de la tabla de particiones." },
    ];
  }
  return [
    { q: `¿Qué capacidad conviene elegir al aplicar esta guía sobre ${clean.toLowerCase().slice(0, 50)}?`, a: "Como regla práctica, calcula el espacio ocupado actualmente y multiplícalo por 2,5 para cubrir crecimiento durante 3 a 5 años sin saturar el rendimiento del disco (especialmente en SSD, donde conviene dejar al menos 15% libre)." },
    { q: "¿Funcionan estos discos externos en Windows y macOS a la vez?", a: "Sí, siempre que los formatees en exFAT (lectura y escritura nativa en ambos sistemas). Si solo usarás Mac con Time Machine conviene APFS, y si solo usarás Windows conviene NTFS." },
    { q: "¿Cómo proteger mis archivos importantes frente a un fallo físico del disco?", a: "Aplica la regla 3-2-1: mantén 3 copias de tus datos críticos en al menos 2 soportes físicos distintos y conserva 1 copia fuera de tu vivienda o en nube cifrada." },
  ];
}

// Build redirect lookup map for rewriting internal links inside surviving WP HTML
const REDIRECT_LOOKUP = new Map();
for (const [src, info] of Object.entries(CHANGE_URL_301)) REDIRECT_LOOKUP.set(src, info.dest);
for (const [src, info] of Object.entries(MERGE_301)) REDIRECT_LOOKUP.set(src, info.dest);

const SURVIVING_FINAL_SET = new Set([
  ...Object.keys(KEEP_AND_BOOST),
  ...Object.values(CHANGE_URL_301).map((x) => x.dest),
]);

function sanitizeWpHtml(rawHtml) {
  let h = (rawHtml || "")
    // Remove Gutenberg block comments & YouTube embeds & broken "Quizás también te interese" blocks
    .replace(/<!--\s*\/?wp:[\s\S]*?-->/g, "")
    .replace(/<figure[^>]*wp-block-embed[\s\S]*?<\/figure>/gi, "")
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, "")
    .replace(/<div[^>]*class="[^"]*related[^"]*"[\s\S]*?<\/div>/gi, "")
    .replace(/<p[^>]*>\s*(?:<strong>)?\s*Quiz[áa]s tambi[ée]n te interese:?[\s\S]*?<\/p>(\s*<ul[\s\S]*?<\/ul>)?/gi, "")
    .replace(/<h[2-4][^>]*>\s*Quiz[áa]s tambi[ée]n te interese:?[\s\S]*?<\/h[2-4]>(\s*<ul[\s\S]*?<\/ul>)?/gi, "")
    .replace(/https?:\/\/amzn\.to\/[A-Za-z0-9]+/gi, "#productos-recomendados")
    .replace(/<img\b[^>]*>/gi, "")
    .replace(/<figure[^>]*>\s*(?:<figcaption[\s\S]*?<\/figcaption>)?\s*<\/figure>/gi, "")
    .replace(/<p>\s*(&nbsp;|\s)*<\/p>/gi, "")
    .replace(/<h1\b/gi, "<h2")
    .replace(/<\/h1>/gi, "</h2>")
    .replace(/\b(2021|2022|2023)\b/g, "actualizado")
    .replace(/Disco Externo\s*[–-]\s*Aquí tendrás toda la información sobre Discos[^<.]*/gi, "DiscoExterno.com")
    .trim();

  // Rewrite internal links pointing to discoexterno.com
  h = h.replace(/<a\b([^>]*?)href="https?:\/\/(?:www\.)?discoexterno\.com(\/[^"#?]*)(#[^"]*)?"([^>]*)>([\s\S]*?)<\/a>/gi, (m, pre, p, hash, post, inner) => {
    const normP = p.endsWith("/") ? p : `${p}/`;
    if (SURVIVING_FINAL_SET.has(normP)) {
      return `<a${pre}href="${normP}${hash || ""}"${post}>${inner}</a>`;
    }
    if (REDIRECT_LOOKUP.has(normP)) {
      return `<a${pre}href="${REDIRECT_LOOKUP.get(normP)}${hash || ""}"${post}>${inner}</a>`;
    }
    return `<span>${inner}</span>`;
  });

  // Add id anchors to H2s for TOC
  const toc = [];
  const usedIds = new Set();
  h = h.replace(/<h2([^>]*)>([\s\S]*?)<\/h2>/gi, (_, attrs, inner) => {
    const text = stripTags(inner);
    if (!text) return "";
    let id =
      text
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 48) || "seccion";
    let uniq = id;
    let n = 2;
    while (usedIds.has(uniq)) uniq = `${id}-${n++}`;
    usedIds.add(uniq);
    toc.push({ id: uniq, text });
    return `<h2 id="${uniq}">${inner}</h2>`;
  });

  return { html: h, toc };
}

async function downloadAndOptimizeWpImage(url, slug) {
  if (!url) return null;
  const dest = path.join(WP_IMG_DIR, `${slug}.webp`);
  if (fs.existsSync(dest) && fs.statSync(dest).size > 2000 && fs.statSync(dest).size < MAX_IMG_BYTES) {
    return `/img/wp/${slug}.webp`;
  }
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 8000);
    const res = await fetch(url, { signal: ctrl.signal, headers: { "User-Agent": "Mozilla/5.0" } });
    clearTimeout(timer);
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 1500) return null;
    fs.mkdirSync(WP_IMG_DIR, { recursive: true });
    let out = null;
    for (const q of [70, 60, 50, 42, 35]) {
      const candidate = await sharp(buf)
        .resize(1200, 675, { fit: "cover", position: "attention" })
        .webp({ quality: q, effort: 5 })
        .toBuffer();
      if (candidate.length < MAX_IMG_BYTES) {
        out = candidate;
        break;
      }
    }
    if (!out) {
      out = await sharp(buf).resize(960, 540, { fit: "cover" }).webp({ quality: 35 }).toBuffer();
    }
    fs.writeFileSync(dest, out);
    return `/img/wp/${slug}.webp`;
  } catch {
    return null;
  }
}

// Classify all 471 items
const decisions = [];
const redirects = [];
const gone410 = [];
const wpIdMap = {};
const wpUploadMap = {};
const survivingDocs = [];
const mergedNotesByDest = new Map();

for (const it of items) {
  const sourcePath = it.link.replace(/^https?:\/\/discoexterno\.com/, "") || "/";
  const gsc = gscMap[it.link] || { clicks: 0, impressions: 0, ctr: 0, position: 0 };

  if (KEEP_AND_BOOST[sourcePath]) {
    const cfg = KEEP_AND_BOOST[sourcePath];
    decisions.push({
      id: it.id,
      type: it.type,
      wpCategory: it.cat,
      sourcePath,
      action: "keep_and_boost",
      status: 200,
      targetPath: sourcePath,
      targetHub: cfg.hub,
      clicks: gsc.clicks,
      impressions: gsc.impressions,
      position: gsc.position,
      reason: cfg.reason,
    });
    wpIdMap[it.id] = { status: 301, target: sourcePath };
    if (it.type === "post") {
      survivingDocs.push({ it, targetPath: sourcePath, hub: cfg.hub, action: "keep_and_boost" });
    }
  } else if (CHANGE_URL_301[sourcePath]) {
    const cfg = CHANGE_URL_301[sourcePath];
    decisions.push({
      id: it.id,
      type: it.type,
      wpCategory: it.cat,
      sourcePath,
      action: "change_url_301",
      status: 301,
      targetPath: cfg.dest,
      targetHub: cfg.hub,
      clicks: gsc.clicks,
      impressions: gsc.impressions,
      position: gsc.position,
      reason: cfg.reason,
    });
    redirects.push({ source: sourcePath, destination: cfg.dest, reason: cfg.reason });
    wpIdMap[it.id] = { status: 301, target: cfg.dest };
    if (it.type === "post") {
      survivingDocs.push({ it, targetPath: cfg.dest, hub: cfg.hub, action: "change_url_301" });
    }
  } else if (MERGE_301[sourcePath]) {
    const cfg = MERGE_301[sourcePath];
    decisions.push({
      id: it.id,
      type: it.type,
      wpCategory: it.cat,
      sourcePath,
      action: "merge_301",
      status: 301,
      targetPath: cfg.dest,
      targetHub: null,
      clicks: gsc.clicks,
      impressions: gsc.impressions,
      position: gsc.position,
      reason: cfg.reason,
    });
    redirects.push({ source: sourcePath, destination: cfg.dest, reason: cfg.reason });
    wpIdMap[it.id] = { status: 301, target: cfg.dest };
    if (!mergedNotesByDest.has(cfg.dest)) mergedNotesByDest.set(cfg.dest, []);
    mergedNotesByDest.get(cfg.dest).push(cleanTitle(it.title));
  } else {
    // delete_prune: matrix spam -> 410 Gone; standalone obsolete -> 301 to hub
    const isMatrix = MATRIX_PREFIXES.some((p) => it.slug.startsWith(p));
    if (isMatrix) {
      decisions.push({
        id: it.id,
        type: it.type,
        wpCategory: it.cat,
        sourcePath,
        action: "delete_prune",
        status: 410,
        targetPath: null,
        targetHub: null,
        clicks: gsc.clicks,
        impressions: gsc.impressions,
        position: gsc.position,
        reason: "Poda SEO (410 Gone): permutación matricial IA sin clics / Discovered - currently not indexed",
      });
      gone410.push(sourcePath);
      wpIdMap[it.id] = { status: 410, target: null };
    } else {
      const hubDest = HUB_FALLBACK[it.cat] || "/ssd-externos/";
      decisions.push({
        id: it.id,
        type: it.type,
        wpCategory: it.cat,
        sourcePath,
        action: "delete_prune",
        status: 301,
        targetPath: hubDest,
        targetHub: hubDest.replace(/\//g, ""),
        clicks: gsc.clicks,
        impressions: gsc.impressions,
        position: gsc.position,
        reason: "Poda SEO (301 Hub): artículo standalone obsoleto/genérico sin clics consolidado en su categoría",
      });
      redirects.push({ source: sourcePath, destination: hubDest, reason: "Poda standalone a Hub temático" });
      wpIdMap[it.id] = { status: 301, target: hubDest };
    }
  }
}

// Legacy WordPress category redirects (8 WP categories)
const categoryDecisions = [
  { slug: "consolas", sourcePath: "/category/consolas/", status: 301, targetPath: "/consolas/" },
  { slug: "pc", sourcePath: "/category/pc/", status: 301, targetPath: "/hdd-externos/" },
  { slug: "resenas", sourcePath: "/category/resenas/", status: 301, targetPath: "/ssd-externos/" },
  { slug: "guias", sourcePath: "/category/guias/", status: 301, targetPath: "/ssd-externos/" },
  { slug: "problemas-y-soluciones", sourcePath: "/category/problemas-y-soluciones/", status: 301, targetPath: "/formateo-y-soluciones/" },
  { slug: "seguridad", sourcePath: "/category/seguridad/", status: 301, targetPath: "/nas-y-backups/" },
  { slug: "trucos", sourcePath: "/category/trucos/", status: 301, targetPath: "/formateo-y-soluciones/" },
  { slug: "sin-categoria", sourcePath: "/category/sin-categoria/", status: 410, targetPath: null },
];

for (const c of categoryDecisions) {
  if (c.status === 301 && c.targetPath) {
    redirects.push({ source: c.sourcePath, destination: c.targetPath, reason: `Categoría WP ${c.slug} a Silo` });
    redirects.push({ source: `/category/${c.slug}/page/:page/`, destination: c.targetPath, reason: `Paginación categoría WP ${c.slug}` });
  }
}
// Exact legacy top-level hub paths that are NOT active silos (NEVER wildcard /pc/:slug/ because 5 keep_and_boost live there!)
const legacyExactHubs = [
  { source: "/pc/", destination: "/hdd-externos/", reason: "Hub legacy /pc/ a HDD Externos (sin afectar 5 URLs keep_and_boost /pc/<slug>/)" },
  { source: "/resenas/", destination: "/ssd-externos/", reason: "Hub legacy /resenas/ a SSD Externos" },
  { source: "/guias/", destination: "/ssd-externos/", reason: "Hub legacy /guias/ a SSD Externos" },
  { source: "/problemas-y-soluciones/", destination: "/formateo-y-soluciones/", reason: "Hub legacy /problemas-y-soluciones/" },
  { source: "/seguridad/", destination: "/nas-y-backups/", reason: "Hub legacy /seguridad/" },
  { source: "/trucos/", destination: "/formateo-y-soluciones/", reason: "Hub legacy /trucos/" },
];
redirects.push(...legacyExactHubs);

// Deduplicate redirects by source
const redirDedup = [];
const seenSrc = new Set();
for (const r of redirects) {
  if (!seenSrc.has(r.source)) {
    seenSrc.add(r.source);
    redirDedup.push(r);
  }
}

// Validate 0 redirect chains
const redirCheck = new Map(redirDedup.map((r) => [r.source, r.destination]));
for (const [src, dst] of redirCheck.entries()) {
  if (redirCheck.has(dst)) {
    throw new Error(`Redirect chain detected: ${src} -> ${dst} -> ${redirCheck.get(dst)}`);
  }
}

// Write surviving 58 WP article JSON docs + download & compress valid WP images
fs.mkdirSync(WP_OUT_DIR, { recursive: true });
for (const existing of fs.readdirSync(WP_OUT_DIR)) {
  if (existing.endsWith(".json")) fs.unlinkSync(path.join(WP_OUT_DIR, existing));
}

console.log(`Generating ${survivingDocs.length} boosted WordPress articles and optimizing valid WP thumbnails...`);
let imgOk = 0;

for (const { it, targetPath, hub } of survivingDocs) {
  if (!validCats.has(hub)) {
    throw new Error(`Invalid hub ${hub} for ${targetPath}`);
  }
  const m = targetPath.match(/^\/([^/]+)\/([^/]+)\/$/);
  if (!m) throw new Error(`Invalid targetPath: ${targetPath}`);
  const [, urlCat, finalSlug] = m;

  const title = cleanTitle(it.title);
  const ov = SEO_OVERRIDES[targetPath] || {};
  const seoTitle = ov.seoTitle || buildSeoTitle(title);

  const { html: baseHtml, toc } = sanitizeWpHtml(it.html);
  const plain = stripTags(baseHtml);
  const firstSent = plain.split(/(?<=[.!?])\s+/).slice(0, 2).join(" ").slice(0, 240);
  const quickAnswer =
    ov.quickAnswer ||
    (firstSent.length >= 80
      ? firstSent
      : `${title}: guía técnica actualizada con requisitos reales de interfaz USB, compatibilidad de sistemas de archivos (exFAT, NTFS, APFS) y recomendaciones verificadas de unidades externas.`);

  const metaDescription =
    ov.metaDescription ||
    `${seoTitle}. ${quickAnswer}`.replace(/\s+/g, " ").slice(0, 152).replace(/\s+\S*$/, "") + ".";

  const mergedList = mergedNotesByDest.get(targetPath) || [];
  const techTable = getContextualTechTable(hub, title);
  const hasTable = /<table\b/i.test(baseHtml);

  let enrichedHtml = baseHtml;
  if (!hasTable) {
    enrichedHtml += `\n<h2 id="especificaciones-tecnicas">Tabla Técnica de Referencia y Compatibilidad</h2>\n${techTable}`;
    toc.push({ id: "especificaciones-tecnicas", text: "Tabla Técnica de Referencia y Compatibilidad" });
  }
  if (mergedList.length > 0) {
    const itemsHtml = mergedList
      .slice(0, 5)
      .map((t) => `<li>${t}</li>`)
      .join("");
    enrichedHtml += `\n<h2 id="guia-consolidada">Aspectos Clave Integrados en Esta Guía Maestra</h2>\n<p>Para evitar información dispersa y ofrecerte una referencia técnica única y verificada, esta guía consolidada integra y actualiza los puntos críticos sobre compatibilidad, formato, velocidades reales y prevención de errores:</p>\n<ul>${itemsHtml}</ul>`;
    toc.push({ id: "guia-consolidada", text: "Aspectos Clave Integrados en Esta Guía Maestra" });
  }

  const products = getContextualProducts(hub, title);
  const faqs = getContextualFaqs(hub, title);
  const keyPoints = [
    `Compatibilidad verificada y velocidades reales en MB/s según puerto USB disponible.`,
    `Elección segura de sistema de archivos (exFAT, NTFS o APFS) sin pérdida de datos.`,
    `Recomendaciones técnicas con enlace directo a Amazon España y Amazon Estados Unidos.`,
  ];

  let imageObj = null;
  if (it.thumbUrl) {
    const localSrc = await downloadAndOptimizeWpImage(it.thumbUrl, finalSlug);
    if (localSrc) {
      imgOk++;
      imageObj = {
        src: localSrc,
        alt: `${title} — guía técnica de almacenamiento externo`,
        width: 1200,
        height: 675,
      };
      const oldUploadPath = it.thumbUrl.replace(/^https?:\/\/discoexterno\.com/, "");
      if (oldUploadPath.startsWith("/wp-content/uploads/")) {
        wpUploadMap[oldUploadPath] = localSrc;
      }
    }
  }

  const totalPlain = `${quickAnswer} ${stripTags(enrichedHtml)} ${products.map((p) => `${p.name} ${p.summary}`).join(" ")} ${faqs.map((f) => `${f.q} ${f.a}`).join(" ")}`;
  const words = totalPlain.split(/\s+/).filter(Boolean).length;
  const isReviewOrGuide = /mejores-|analisis|vs-|disco-duro-externo-portatil|guia-compra/.test(finalSlug);

  const doc = {
    source: "wp",
    type: isReviewOrGuide ? "transactional" : "informational",
    seoStatus: "indexed",
    releaseAt: LAUNCH_DATE,
    requiresImage: false,
    slug: finalSlug,
    urlCategory: urlCat,
    category: hub,
    path: targetPath,
    title,
    seoTitle,
    metaDescription,
    primaryKeyword: finalSlug.replace(/-/g, " "),
    datePublished: it.date || "2024-06-12",
    dateModified: LAUNCH_DATE,
    image: imageObj,
    quickAnswer,
    keyPoints,
    products,
    html: enrichedHtml,
    toc,
    faqs,
    words,
    readingMinutes: Math.max(4, Math.round(words / 210)),
    indexable: true,
  };

  fs.writeFileSync(path.join(WP_OUT_DIR, `${urlCat}__${finalSlug}.json`), JSON.stringify(doc, null, 2));
}

const counts = decisions.reduce((acc, d) => {
  acc[d.action] = (acc[d.action] || 0) + 1;
  return acc;
}, {});

fs.writeFileSync(
  path.join(ROOT, "data", "wp-migration-decisions.json"),
  JSON.stringify({ auditedAt: LAUNCH_DATE, total: decisions.length, counts, categoryDecisions, decisions }, null, 2)
);
fs.writeFileSync(path.join(ROOT, "data", "redirects.json"), JSON.stringify(redirDedup, null, 2));
fs.writeFileSync(path.join(ROOT, "data", "gone-410.json"), JSON.stringify(gone410, null, 2));
fs.writeFileSync(path.join(ROOT, "data", "wp-id-map.json"), JSON.stringify(wpIdMap, null, 2));
fs.writeFileSync(path.join(ROOT, "data", "wp-upload-map.json"), JSON.stringify(wpUploadMap, null, 2));

console.log("✓ WP Migration complete:", counts);
console.log(`✓ Surviving WP articles written: ${survivingDocs.length} | Optimized WP images: ${imgOk} | 301 redirects: ${redirDedup.length} | 410 Gone: ${gone410.length}`);

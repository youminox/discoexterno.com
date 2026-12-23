import { NextResponse } from "next/server";
import { getCategories, getCategory, getCategoryPageCount, getPublishedByCategory, getTodayIso } from "@/lib/content";
import { LAUNCH_DATE, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export async function GET(
  _req: Request,
  context: { params: Promise<{ name: string }> }
) {
  const { name } = await context.params;
  if (!name.endsWith(".xml")) {
    return new NextResponse("Not Found", { status: 404 });
  }
  const key = name.slice(0, -4);
  const today = getTodayIso();

  const urls: { loc: string; lastmod: string; priority: string }[] = [];

  if (key === "pages") {
    urls.push({ loc: `${SITE_URL}/`, lastmod: today, priority: "1.0" });
    for (const c of getCategories()) {
      urls.push({ loc: `${SITE_URL}/${c.slug}/`, lastmod: today, priority: "0.9" });
      const pages = getCategoryPageCount(c.slug);
      for (let p = 2; p <= pages; p++) {
        urls.push({ loc: `${SITE_URL}/${c.slug}/pagina/${p}/`, lastmod: today, priority: "0.5" });
      }
    }
    urls.push({ loc: `${SITE_URL}/carlos-eden-lingan-borja/`, lastmod: today, priority: "0.7" });
    for (const legal of [
      "/sobre-nosotros/",
      "/aviso-afiliados-amazon/",
      "/aviso-legal/",
      "/politica-privacidad/",
      "/politica-de-cookies/",
      "/terminos-y-condiciones/",
      "/contacto/",
    ]) {
      urls.push({ loc: `${SITE_URL}${legal}`, lastmod: LAUNCH_DATE, priority: "0.4" });
    }
  } else {
    const cat = getCategory(key);
    if (!cat) return new NextResponse("Not Found", { status: 404 });
    // Strictly ONLY published/released articles (never future vault items, never 301/410)
    const published = getPublishedByCategory(cat.slug);
    for (const art of published) {
      urls.push({
        loc: `${SITE_URL}${art.path}`,
        lastmod: art.dateModified || art.releaseAt || LAUNCH_DATE,
        priority: art.type === "transactional" ? "0.8" : "0.7",
      });
    }
  }

  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls
      .map(
        (u) =>
          `  <url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod><priority>${u.priority}</priority></url>`
      )
      .join("\n") +
    `\n</urlset>\n`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=86400",
    },
  });
}

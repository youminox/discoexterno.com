import { NextResponse } from "next/server";
import { getCategories, getTodayIso } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export function GET() {
  const today = getTodayIso();
  const cats = getCategories();
  const entries = [
    `${SITE_URL}/sitemaps/pages.xml`,
    ...cats.map((c) => `${SITE_URL}/sitemaps/${c.slug}.xml`),
  ];

  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    entries.map((loc) => `  <sitemap><loc>${loc}</loc><lastmod>${today}</lastmod></sitemap>`).join("\n") +
    `\n</sitemapindex>\n`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=86400",
    },
  });
}

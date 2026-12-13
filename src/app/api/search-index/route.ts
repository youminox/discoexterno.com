import { NextResponse } from "next/server";
import { getCategories, getPublishedArticles } from "@/lib/content";

export const revalidate = 86400;

/**
 * Published-only lightweight search index (server-only gate: NEVER exposes future vault articles).
 */
export function GET() {
  const catShort = new Map(getCategories().map((c) => [c.slug, c.short]));
  const items = getPublishedArticles().map((a) => ({
    p: a.path,
    t: a.title,
    c: catShort.get(a.category) || a.category,
    y: a.type === "transactional" ? "T" : "I",
    k: a.primaryKeyword,
  }));

  return NextResponse.json(
    { total: items.length, items },
    {
      headers: {
        "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=86400",
      },
    }
  );
}

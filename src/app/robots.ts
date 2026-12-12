import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/wp-admin/", "/wp-login.php", "/wp-json/", "/xmlrpc.php", "/author/", "/tag/"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap-index.xml`,
  };
}

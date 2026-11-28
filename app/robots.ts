import type { MetadataRoute } from "next";
import { publishedContent } from "@/lib/content";

export default function robots(): MetadataRoute.Robots {
  const base = publishedContent.meta.siteUrl.replace(/\/$/, "");
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/admin" },
    sitemap: base ? `${base}/sitemap.xml` : undefined,
  };
}

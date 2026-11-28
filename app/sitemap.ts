import type { MetadataRoute } from "next";
import { publishedContent } from "@/lib/content";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = publishedContent.meta.siteUrl.replace(/\/$/, "");
  return base ? [{ url: `${base}/`, changeFrequency: "monthly", priority: 1 }] : [];
}

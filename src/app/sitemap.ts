import type { MetadataRoute } from "next";
import { LOCALES } from "@/lib/i18n/config";

const PUBLIC_PATHS = [
  "",
  "/about",
  "/expertise",
  "/treatments",
  "/anatomy",
  "/testimonials",
  "/booking",
  "/contact",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const entries: MetadataRoute.Sitemap = [];

  for (const locale of LOCALES) {
    for (const path of PUBLIC_PATHS) {
      entries.push({
        url: `${baseUrl}/${locale}${path}`,
        lastModified: new Date("2026-12-12"),
        changeFrequency: path === "" ? "weekly" : "monthly",
        priority: path === "" ? 1.0 : 0.8,
      });
    }
  }

  return entries;
}

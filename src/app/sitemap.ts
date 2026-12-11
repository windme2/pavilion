import type { MetadataRoute } from "next";
import { properties } from "@/lib/data";
import { SITE_URL } from "@/lib/site";

// The portfolio is personal demo data stored in the browser, so it is left out.
const PAGES = ["/", "/properties", "/planner", "/how-it-works", "/faq", "/legal/terms", "/legal/privacy", "/legal/risk"];

export default function sitemap(): MetadataRoute.Sitemap {
  return [...PAGES, ...properties.map((p) => `/properties/${p.id}`)].map((path) => ({
    url: new URL(path, SITE_URL).href,
  }));
}

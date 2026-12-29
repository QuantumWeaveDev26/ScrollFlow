import type { MetadataRoute } from "next";
import { TEMPLATES } from "@/data/catalog";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://scrollflow.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "",
    "/builder",
    "/templates",
    "/skills",
    "/3d-builder",
    "/cinematic-scroll",
    "/walk-in",
    "/free",
    "/components",
    "/shaders",
    "/sections",
    "/ui",
    "/mcp",
    "/ebook",
    "/why-scrollflow",
    "/faq",
    "/contact",
    "/login",
    "/terms",
    "/privacy",
  ];

  const staticEntries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: new Date("2026-12-22"),
    changeFrequency: route === "" || route === "/templates" ? "weekly" : "monthly",
    priority:
      route === ""
        ? 1.0
        : route === "/templates" || route === "/walk-in" || route === "/cinematic-scroll"
          ? 0.9
          : 0.7,
  }));

  const templateEntries: MetadataRoute.Sitemap = TEMPLATES.map((t) => ({
    url: `${SITE_URL}/templates/${t.slug}`,
    lastModified: new Date(t.createdAt),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [...staticEntries, ...templateEntries];
}

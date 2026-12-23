import type { MetadataRoute } from "next";
import { components } from "@/lib/components";
import { DOCS } from "@/lib/docs";
import { PRO_ENABLED, proComponents } from "@/lib/pro";
import { SITE_URL } from "@/lib/site";
import { templates } from "@/lib/templates";

const lastModified = new Date("2026-07-30");

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE_URL,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/components`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/mcp`,
      lastModified: new Date("2026-10-05"),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/testimonials`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/sponsors`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/privacy`,
      lastModified,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/terms`,
      lastModified,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    ...(PRO_ENABLED
      ? ["/pricing", ...DOCS.map((doc) => doc.href)].map((path) => ({
          url: `${SITE_URL}${path}`,
          lastModified: new Date("2026-12-19"),
          changeFrequency: "monthly" as const,
          priority: 0.8,
        }))
      : []),
    ...(PRO_ENABLED
      ? [
          "/templates",
          ...templates.map(({ slug }) => `/templates/${slug}`),
        ].map((path) => ({
          url: `${SITE_URL}${path}`,
          lastModified: new Date("2026-12-23"),
          changeFrequency: "monthly" as const,
          priority: 0.8,
        }))
      : []),
    ...[...components, ...proComponents].map((component) => ({
      url: `${SITE_URL}${component.href}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}

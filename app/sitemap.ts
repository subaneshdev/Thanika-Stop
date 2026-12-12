import type { MetadataRoute } from "next";

const ROUTES = [
  "",
  "/grievance",
  "/track",
  "/activities",
  "/kolathur",
  "/volunteer",
  "/transparency",
  "/contact",
  "/privacy",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return ROUTES.map((r) => ({
    url: `${site}/ta${r}`,
    changeFrequency: r === "/activities" ? "daily" : "weekly",
    priority: r === "" ? 1 : 0.7,
    alternates: { languages: { ta: `${site}/ta${r}`, en: `${site}/en${r}` } },
  }));
}

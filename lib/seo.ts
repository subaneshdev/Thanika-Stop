import type { Metadata } from "next";

/** Canonical + hreflang links for a page that exists in both languages. */
export function alternates(locale: string, path = ""): Metadata["alternates"] {
  return {
    canonical: `/${locale}${path}`,
    languages: { ta: `/ta${path}`, en: `/en${path}`, "x-default": `/ta${path}` },
  };
}

/** Per-page Open Graph that keeps the poster image of the right language. */
export function pageMeta(
  locale: string,
  path: string,
  title: string,
  description?: string,
): Metadata {
  return {
    title,
    description,
    alternates: alternates(locale, path),
    openGraph: {
      title,
      description,
      url: `/${locale}${path}`,
      images: [{ url: `/og/og-${locale === "en" ? "en" : "ta"}.png`, width: 1200, height: 630 }],
    },
  };
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { MobileBottomBar } from "@/components/site/mobile-bottom-bar";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { routing } from "@/i18n/routing";
import { alternates } from "@/lib/seo";
import { existsSync } from "node:fs";
import path from "node:path";
import { SiteAnalytics } from "@/components/analytics";
import { WelcomeCard } from "@/components/welcome/welcome-card";
import { getAsset } from "@/lib/assets";
import { getCategories, getContent, getSettings, pick } from "@/lib/data";
import { publicEnv } from "@/lib/env";
import { fontVariables } from "../fonts";
import "../globals.css";

// A REAL recording of his voice only. Never generated or cloned.
const hasWelcomeAudio = existsSync(path.join(process.cwd(), "public/welcome/welcome-ta.mp3"));

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    metadataBase: new URL(publicEnv.siteUrl),
    title: t("title"),
    description: t("description"),
    // Home page links; every other page sets its own canonical + hreflang (lib/seo.ts).
    alternates: alternates(locale),
    openGraph: {
      type: "website",
      siteName: locale === "en" ? "Kolathur Kural" : "கொளத்தூர் குரல்",
      title: t("title"),
      description: t("description"),
      locale: locale === "en" ? "en_IN" : "ta_IN",
      alternateLocale: locale === "en" ? "ta_IN" : "en_IN",
      images: [{ url: `/og/og-${locale}.png`, width: 1200, height: 630, alt: t("title") }],
    },
    twitter: { card: "summary_large_image", images: [`/og/og-${locale}.png`] },
    icons: { icon: "/favicon.ico" },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const [settings, content, categories, tw] = await Promise.all([
    getSettings(),
    getContent(),
    getCategories(),
    getTranslations({ locale, namespace: "welcome" }),
  ]);
  const welcome = content.welcome;
  const welcomeText = welcome ? pick(locale, welcome.ta, welcome.en) : tw("defaultText");
  const categoryNames = Object.fromEntries(
    categories.map((c) => [c.slug, pick(locale, c.name_ta, c.name_en)]),
  );

  return (
    <html lang={locale} className={fontVariables} suppressHydrationWarning>
      <body>
        <NextIntlClientProvider>
          <SiteHeader />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <SiteFooter />
          <WelcomeCard
            text={welcomeText}
            categoryNames={categoryNames}
            vanakkam={getAsset("welcome/welcome-vanakkam")}
            invite={getAsset("welcome/welcome-invite")}
            chipFace={getAsset("welcome/thanika-smile")}
            audioSrc={locale === "ta" && hasWelcomeAudio ? "/welcome/welcome-ta.mp3" : null}
            electionMode={settings.election_mode}
          />
          <MobileBottomBar phone={settings.office_phone} whatsapp={settings.office_whatsapp} />
        </NextIntlClientProvider>
        {process.env.VERCEL === "1" && <SiteAnalytics />}
      </body>
    </html>
  );
}

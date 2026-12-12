import { pageMeta } from "@/lib/seo";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/site/page-header";
import { TrackView } from "@/components/track/track-view";
import { getSettings } from "@/lib/data";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "track" });
  return pageMeta(locale, "/track", t("title"), t("intro"));
}

export default async function TrackPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ t?: string }>;
}) {
  const { locale } = await params;
  const { t: ticket } = await searchParams;
  setRequestLocale(locale);
  const [t, settings] = await Promise.all([getTranslations("track"), getSettings()]);
  return (
    <>
      <PageHeader title={t("title")} intro={t("intro")} routeFrom="டிக்கெட்" routeTo="தீர்வு" />
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <TrackView initialTicket={ticket?.toUpperCase()} officePhone={settings.office_phone} />
      </div>
    </>
  );
}

import { pageMeta } from "@/lib/seo";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { VolunteerForm } from "@/components/forms/volunteer-form";
import { PageHeader } from "@/components/site/page-header";
import { getAreas } from "@/lib/data";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages" });
  return pageMeta(locale, "/volunteer", t("volTitle"), t("volIntro"));
}

export default async function VolunteerPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, areas] = await Promise.all([getTranslations("pages"), getAreas()]);
  return (
    <>
      <PageHeader
        title={t("volTitle")}
        intro={t("volIntro")}
        routeFrom={locale === "en" ? "You" : "நீங்கள்"}
        routeTo={locale === "en" ? "Kolathur" : "கொளத்தூர்"}
      />
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <VolunteerForm areas={areas} locale={locale} />
      </div>
    </>
  );
}

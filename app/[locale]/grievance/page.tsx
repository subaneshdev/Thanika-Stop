import { pageMeta } from "@/lib/seo";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { GrievanceForm } from "@/components/grievance/grievance-form";
import { PageHeader } from "@/components/site/page-header";
import { getAreas, getCategories, getContent, getSettings, pick } from "@/lib/data";
import { hasSupabase } from "@/lib/env";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "form" });
  return pageMeta(locale, "/grievance", t("title"), t("intro"));
}

export default async function GrievancePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ c?: string }>;
}) {
  const { locale } = await params;
  const { c } = await searchParams;
  setRequestLocale(locale);
  const [t, categories, areas, settings, content] = await Promise.all([
    getTranslations("form"),
    getCategories(),
    getAreas(),
    getSettings(),
    getContent(),
  ]);
  const msg = (key: string, fallbackTa: string, fallbackEn: string) =>
    pick(locale, content[key]?.ta ?? fallbackTa, content[key]?.en ?? fallbackEn);

  const guide = [
    {
      image: "welcome/face-front-smile",
      message: msg("guide_step_1", "முதலில் பிரச்சனையை சொல்லுங்கள்.", "First, tell us the problem."),
    },
    {
      image: "welcome/face-34-left-smile",
      message: msg(
        "guide_step_2",
        "எந்த தெரு? சரியான இடம் தெரிந்தால் விரைவில் வருவோம்.",
        "Which street? If we know the exact spot, we can come sooner.",
      ),
    },
    {
      image: "welcome/face-front-speaking",
      message: msg(
        "guide_step_3",
        "உங்கள் விவரங்கள் பாதுகாப்பாக இருக்கும்.",
        "Your details will be kept safe.",
      ),
    },
    {
      image: "welcome/welcome-vanakkam",
      message: msg(
        "guide_success",
        "நன்றி! நாங்கள் பயணத்தைத் தொடங்கிவிட்டோம்.",
        "Thank you! We have started the journey.",
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title={t("title")}
        intro={t("intro")}
        routeFrom={locale === "en" ? "Kolathur" : "கொளத்தூர்"}
        routeTo="தீர்வு"
      />
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <GrievanceForm
          categories={categories}
          areas={areas}
          helplines={settings.emergency_helplines ?? []}
          initialCategory={c}
          mapCenter={settings.office_location}
          guide={guide}
          maintenance={settings.maintenance_mode === true}
          monsoon={settings.monsoon_mode === true}
          electionMode={settings.election_mode === true}
          connected={hasSupabase()}
        />
      </div>
    </>
  );
}

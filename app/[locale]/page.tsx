import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { use } from "react";
import { LanguageToggle } from "@/components/language-toggle";

export default function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = use(params);
  setRequestLocale(locale);
  const t = useTranslations();

  return (
    <main className="flex min-h-svh flex-col">
      <header className="flex items-center justify-between border-b-[3px] border-tvk-yellow bg-paper px-5 py-4">
        <span className="text-xl font-semibold text-tvk-maroon">{t("brand.name")}</span>
        <LanguageToggle />
      </header>
      <section className="flex flex-1 flex-col justify-center gap-5 px-5 py-16 sm:px-12">
        <p className="text-sm font-semibold tracking-wide text-lake-blue uppercase">
          {t("home.eyebrow")}
        </p>
        <h1 className="max-w-4xl text-4xl leading-tight font-semibold text-ink sm:text-6xl">
          {t("brand.tagline")}
        </h1>
        <p className="inline-flex w-fit rounded-full bg-tvk-red px-5 py-3 font-semibold text-white">
          {t("brand.short")}
        </p>
        <p className="text-charcoal">
          {t("home.building")} · {t("home.phase")}
        </p>
      </section>
    </main>
  );
}

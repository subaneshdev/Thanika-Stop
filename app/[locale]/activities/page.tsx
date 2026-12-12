import { pageMeta } from "@/lib/seo";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ActivityCard } from "@/components/activity-card";
import { Fish } from "@/components/kolathur-vectors";
import { PageHeader } from "@/components/site/page-header";
import { Link } from "@/i18n/navigation";
import { getActivities } from "@/lib/data";
import { cn } from "@/lib/utils";

const KINDS = ["meeting", "field_visit", "welfare", "event"] as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages" });
  return pageMeta(locale, "/activities", t("activitiesTitle"), t("activitiesIntro"));
}

export default async function ActivitiesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ kind?: string }>;
}) {
  const { locale } = await params;
  const { kind } = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations("pages");
  const active = KINDS.find((k) => k === kind);
  const items = await getActivities(60, active);

  return (
    <>
      <PageHeader title={t("activitiesTitle")} intro={t("activitiesIntro")} />
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6">
        <nav aria-label={t("activitiesTitle")} className="flex flex-wrap gap-2">
          {[undefined, ...KINDS].map((k) => (
            <Link
              key={k ?? "all"}
              href={k ? `/activities?kind=${k}` : "/activities"}
              aria-current={active === k ? "page" : undefined}
              className={cn(
                "inline-flex min-h-12 items-center rounded-full border-2 px-5 font-semibold",
                active === k
                  ? "border-ink bg-ink text-white"
                  : "border-input bg-white hover:border-ink",
              )}
            >
              {k ? t(k) : t("all")}
            </Link>
          ))}
        </nav>
        {items.length ? (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((a) => (
              <li key={a.id}>
                <ActivityCard a={a} locale={locale} kindLabel={t(a.kind)} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <Fish animated className="h-12 w-auto" />
            <p className="text-lg">{(await getTranslations("home"))("activitiesEmpty")}</p>
          </div>
        )}
      </div>
    </>
  );
}

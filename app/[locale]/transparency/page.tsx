import { pageMeta } from "@/lib/seo";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/site/page-header";
import { BarList, MonthlyChart } from "@/components/transparency-charts";
import { Card } from "@/components/ui/card";
import { statusLabels } from "@/components/ui/status-chip";
import type { GrievanceStatus } from "@/lib/categories";
import { getPublicStats } from "@/lib/data";

export const revalidate = 600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages" });
  return pageMeta(locale, "/transparency", t("trTitle"), t("trIntro"));
}

export default async function TransparencyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const en = locale === "en";
  const [t, th, stats] = await Promise.all([
    getTranslations("pages"),
    getTranslations("home"),
    getPublicStats(),
  ]);

  return (
    <>
      <PageHeader title={t("trTitle")} intro={t("trIntro")} />
      <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
        {!stats ? (
          <Card>{t("noData")}</Card>
        ) : (
          <>
            <dl className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {[
                [th("statReceived"), stats.total],
                [th("statResolved"), stats.resolved],
                [t("medianDays"), stats.median_days ?? "—"],
                [th("statAreas"), stats.areas],
              ].map(([k, v]) => (
                <Card key={k as string} className="flex flex-col-reverse gap-1">
                  <dt className="text-sm text-muted-foreground">{k}</dt>
                  <dd className="font-mono text-4xl font-bold text-tvk-red-deep">{v}</dd>
                </Card>
              ))}
            </dl>
            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <h2 className="mb-4 text-xl font-semibold">{t("byCategory")}</h2>
                <BarList
                  label={t("byCategory")}
                  data={stats.by_category.map((c) => ({
                    name: en ? c.name_en : c.name_ta,
                    n: c.n,
                  }))}
                />
              </Card>
              <Card>
                <h2 className="mb-4 text-xl font-semibold">{t("byArea")}</h2>
                <BarList
                  label={t("byArea")}
                  data={stats.by_area.map((a) => ({ name: en ? a.name_en : a.name_ta, n: a.n }))}
                />
              </Card>
              <Card>
                <h2 className="mb-4 text-xl font-semibold">{t("byStatus")}</h2>
                <BarList
                  label={t("byStatus")}
                  data={stats.by_status.map((s) => ({
                    name: statusLabels[s.status as GrievanceStatus]?.[en ? "en" : "ta"] ?? s.status,
                    n: s.n,
                  }))}
                />
              </Card>
              <Card>
                <h2 className="mb-4 text-xl font-semibold">{t("monthly")}</h2>
                {stats.monthly.length ? (
                  <MonthlyChart
                    data={stats.monthly}
                    label={t("monthly")}
                    receivedLabel={t("received")}
                    resolvedLabel={t("resolvedLabel")}
                  />
                ) : (
                  <p>{t("noData")}</p>
                )}
              </Card>
            </div>
          </>
        )}
      </div>
    </>
  );
}

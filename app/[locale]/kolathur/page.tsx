import { pageMeta } from "@/lib/seo";
import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AiLabel } from "@/components/ai-label";
import { AreaMap } from "@/components/area-map";
import { Fish, Gopuram, Stamp600099 } from "@/components/kolathur-vectors";
import { PhotoPlaceholder } from "@/components/photo-placeholder";
import { PageHeader } from "@/components/site/page-header";
import { Card } from "@/components/ui/card";
import { getAsset } from "@/lib/assets";
import { getAreas, getCivicContacts, pick } from "@/lib/data";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages" });
  return pageMeta(locale, "/kolathur", t("kolathurTitle"), t("kolathurIntro"));
}

export default async function KolathurPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const en = locale === "en";
  const [t, th, areas, contacts] = await Promise.all([
    getTranslations("pages"),
    getTranslations("home"),
    getAreas(),
    getCivicContacts(),
  ]);
  const pins = areas
    .filter((a) => a.verified && a.lat != null && a.lng != null)
    .map((a) => ({ lat: a.lat as number, lng: a.lng as number, name: en ? a.name_en : a.name_ta }));
  const pride = [
    ["kolathur/retteri-lake", t("lake")],
    ["kolathur/fish-market", t("fish")],
    ["kolathur/street-morning", t("street")],
  ] as const;

  return (
    <>
      <PageHeader title={t("kolathurTitle")} intro={t("kolathurIntro")}>
        <Stamp600099 className="h-24 w-24" />
      </PageHeader>
      <div className="mx-auto max-w-6xl space-y-16 px-4 py-12 sm:px-6">
        <section aria-labelledby="areas-h" className="space-y-5">
          <h2 id="areas-h" className="font-display text-3xl text-tvk-maroon sm:text-4xl">
            {th("areasServe")}
          </h2>
          <ul className="flex flex-wrap gap-2">
            {areas.map((a) => (
              <li
                key={a.id}
                className="rounded-full border-2 border-ink bg-white px-4 py-2 font-semibold"
              >
                {en ? a.name_en : a.name_ta}
                {a.ward_no ? (
                  <span className="ml-2 font-mono text-sm text-muted-foreground">#{a.ward_no}</span>
                ) : null}
              </li>
            ))}
          </ul>
          {areas.some((a) => !a.verified) ? (
            <p className="text-sm text-muted-foreground">
              {(await getTranslations("form"))("areasPending")}
            </p>
          ) : null}
          <h3 className="pt-4 text-xl font-semibold">{t("mapTitle")}</h3>
          {pins.length ? (
            <AreaMap pins={pins} label={t("mapTitle")} />
          ) : (
            <Card className="kolam-texture flex items-center gap-4">
              <Fish animated className="h-10 w-auto" />
              <p>{t("mapPending")}</p>
            </Card>
          )}
        </section>

        <section aria-labelledby="call-h" className="space-y-5">
          <h2 id="call-h" className="font-display text-3xl text-tvk-maroon sm:text-4xl">
            {t("whoToCall")}
          </h2>
          {contacts.length ? (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {contacts.map((c) => (
                <li key={c.id}>
                  <a
                    href={`tel:${c.phone}`}
                    className="block h-full space-y-1 rounded-card border border-border bg-white p-5 shadow-warm hover:border-ink"
                  >
                    <p className="text-lg font-semibold">{pick(locale, c.name_ta, c.name_en)}</p>
                    <p className="font-mono text-xl font-bold text-tvk-red-deep">{c.phone}</p>
                    {pick(locale, c.notes_ta, c.notes_en) ? (
                      <p className="text-sm text-muted-foreground">
                        {pick(locale, c.notes_ta, c.notes_en)}
                      </p>
                    ) : null}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <Card className="text-charcoal">{t("contactsPending")}</Card>
          )}
        </section>

        <section aria-labelledby="pride-h" className="space-y-5">
          <h2
            id="pride-h"
            className="font-display flex items-end gap-3 text-3xl text-tvk-maroon sm:text-4xl"
          >
            {t("pride")} <Gopuram className="h-14 w-auto" />
          </h2>
          <ul className="grid gap-4 md:grid-cols-3">
            {pride.map(([name, label]) => {
              const a = getAsset(name);
              return (
                <li key={name} className="overflow-hidden rounded-card bg-white shadow-warm">
                  <div className="relative aspect-[4/3]">
                    {a ? (
                      <>
                        <Image
                          src={a.src}
                          alt={label}
                          fill
                          sizes="(min-width: 768px) 33vw, 100vw"
                          className="object-cover"
                        />
                        {a.ai_generated ? <AiLabel /> : null}
                      </>
                    ) : (
                      <PhotoPlaceholder className="size-full" />
                    )}
                  </div>
                  <p className="p-4 text-lg font-semibold">{label}</p>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </>
  );
}

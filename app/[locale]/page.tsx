import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ActivityCard } from "@/components/activity-card";
import { AiLabel } from "@/components/ai-label";
import { CountUp } from "@/components/home/count-up";
import { Hero } from "@/components/home/hero";
import { RouteJourney } from "@/components/home/route-journey";
import { SubscribeForm } from "@/components/home/subscribe-form";
import {
  BuntingDivider,
  CategoryIcon,
  Egret,
  Kolam,
  LakeHorizon,
  RainDrops,
  RouteBoard,
} from "@/components/kolathur-vectors";
import { PhotoPlaceholder } from "@/components/photo-placeholder";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { getAsset } from "@/lib/assets";
import {
  getActivities,
  getAreas,
  getCategories,
  getContent,
  getPublicStats,
  getSettings,
  pick,
} from "@/lib/data";

export const revalidate = 300;

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const en = locale === "en";
  const [t, tp, settings, stats, categories, areas, activities, content] = await Promise.all([
    getTranslations("home"),
    getTranslations("pages"),
    getSettings(),
    getPublicStats(),
    getCategories(),
    getAreas(),
    getActivities(3),
    getContent(),
  ]);
  const monsoon = settings.monsoon_mode === true;
  const election = settings.election_mode === true;
  const tiles = (() => {
    const list = categories.filter((c) => c.slug !== "other").slice(0, 12);
    if (!monsoon) return list;
    const w = list.find((c) => c.slug === "waterlogging");
    return w ? [w, ...list.filter((c) => c !== w)] : list;
  })();
  const shelter = getAsset("kolathur/bus-shelter");
  const invite = getAsset("welcome/welcome-invite") ?? getAsset("welcome/welcome-vanakkam");
  const lake = getAsset("kolathur/retteri-lake");
  const volunteerPhoto = getAsset("welcome/thanika-smile");
  const stopMessage = pick(locale, content.home_stop_message?.ta, content.home_stop_message?.en);

  return (
    <>
      {settings.maintenance_mode ? (
        <div
          role="status"
          className="fixed inset-x-0 top-[var(--header-h)] z-40 bg-tvk-maroon px-4 py-2 text-center text-sm font-semibold text-white"
        >
          {t("maintenanceBanner")}
          {settings.office_whatsapp
            ? ` · ${t("maintenanceWa", { n: settings.office_whatsapp })}`
            : ""}
        </div>
      ) : null}

      <Hero electionMode={election} monsoon={monsoon} />

      {monsoon ? (
        <section className="relative overflow-hidden bg-tvk-yellow text-ink">
          <RainDrops density={20} />
          <div className="relative mx-auto flex max-w-7xl flex-wrap items-center gap-4 px-5 py-5 sm:px-8">
            <p className="font-display text-2xl">{t("monsoonTitle")}</p>
            <p className="font-semibold">{t("monsoonBody")}</p>
            <Button asChild className="ml-auto">
              <Link href="/grievance?c=waterlogging">{t("ctaSubmit")}</Link>
            </Button>
            {settings.emergency_helplines?.map((h) => (
              <a key={h.phone} href={`tel:${h.phone}`} className="font-bold underline">
                {en ? h.label_en : h.label_ta} · {h.phone}
              </a>
            ))}
          </div>
        </section>
      ) : null}

      {/* b) Impact strip */}
      <section aria-label={t("statReceived")} className="bg-ink text-white">
        <dl className="mx-auto grid max-w-7xl grid-cols-2 gap-px bg-white/10 md:grid-cols-4">
          {[
            [t("statReceived"), stats?.total ?? 0, 0],
            [t("statResolved"), stats?.resolved ?? 0, 0],
            [t("statDays"), Number(stats?.median_days ?? 0), 1],
            [t("statAreas"), stats?.areas ?? 0, 0],
          ].map(([label, value, dec]) => (
            <div
              key={label as string}
              className="flex flex-col-reverse gap-1 bg-ink px-5 py-8 sm:px-8"
            >
              <dt className="text-sm text-white/75">{label}</dt>
              <dd className="font-mono text-[clamp(32px,5vw,56px)] leading-none font-bold text-tvk-yellow">
                <CountUp value={value as number} decimals={dec as number} locale={locale} />
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* c) How it works: the bus route */}
      <section
        aria-labelledby="how-h"
        className="relative overflow-hidden bg-tvk-red py-20 text-white"
      >
        <div className="mx-auto max-w-7xl space-y-12 px-5 sm:px-8">
          <div className="space-y-3">
            <RouteBoard from={en ? "Kolathur" : "கொளத்தூர்"} to="தீர்வு" />
            <h2 id="how-h" className="font-display text-[clamp(36px,6vw,72px)]">
              {t("howTitle")}
            </h2>
            <p className="text-lg text-white/85">{t("howSub")}</p>
          </div>
          <RouteJourney
            stops={[
              { title: t("how1"), body: t("how1d") },
              { title: t("how2"), body: t("how2d") },
              { title: t("how3"), body: t("how3d") },
              { title: t("how4"), body: t("how4d") },
            ]}
          />
        </div>
      </section>

      {/* d) Category tiles */}
      <section aria-labelledby="cat-h" className="paper-grain py-20">
        <div className="mx-auto max-w-7xl space-y-8 px-5 sm:px-8">
          <div className="space-y-2">
            <h2 id="cat-h" className="font-display text-[clamp(32px,5vw,60px)] text-tvk-maroon">
              {t("catTitle")}
            </h2>
            <p className="text-lg text-charcoal">{t("catSub")}</p>
          </div>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {tiles.map((c) => {
              const photo = getAsset(`sections/${c.slug}`);
              return (
                <li key={c.slug}>
                  <Link
                    href={`/grievance?c=${c.slug}`}
                    className={`group relative flex aspect-[4/3] flex-col justify-end overflow-hidden rounded-card shadow-warm transition-transform duration-300 hover:-rotate-2 focus-visible:-rotate-2 ${photo ? "bg-charcoal text-white" : "border border-border bg-white text-ink"}`}
                  >
                    {photo ? (
                      <Image
                        src={photo.src}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 25vw, 50vw"
                        className="object-cover grayscale transition-[filter,transform] duration-500 group-hover:scale-105 group-hover:grayscale-0 group-focus-visible:scale-105 group-focus-visible:grayscale-0"
                      />
                    ) : (
                      <div className="kolam-texture absolute inset-0 flex items-center justify-center">
                        <CategoryIcon
                          slug={c.slug}
                          className="size-20 opacity-90 transition-transform duration-300 group-hover:scale-110"
                        />
                      </div>
                    )}
                    {photo?.ai_generated ? (
                      <AiLabel className="top-3 right-3 bottom-auto left-auto text-[10px]" />
                    ) : null}
                    {c.slug === "waterlogging" ? <RainDrops density={14} /> : null}
                    {photo ? (
                      <>
                        <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/30 to-transparent" />
                        <span className="absolute top-3 left-3 flex size-12 items-center justify-center rounded-full bg-paper">
                          <CategoryIcon slug={c.slug} className="size-8" />
                        </span>
                      </>
                    ) : null}
                    <span className="relative p-4">
                      <span className="block text-lg leading-tight font-semibold">
                        {en ? c.name_en : c.name_ta}
                      </span>
                      {!en ? (
                        <span
                          className={`block text-sm ${photo ? "text-white/80" : "text-muted-foreground"}`}
                        >
                          {c.name_en}
                        </span>
                      ) : null}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <BuntingDivider />

      {/* e) This is your stop */}
      <section
        aria-labelledby="stop-h"
        className="kolam-texture relative overflow-hidden bg-paper py-20"
      >
        {shelter ? (
          <Image
            src={shelter.src}
            alt=""
            fill
            sizes="100vw"
            className="object-cover opacity-15 sepia"
          />
        ) : null}
        <div className="relative mx-auto grid max-w-7xl items-end gap-10 px-5 sm:px-8 md:grid-cols-[1fr_auto]">
          <div className="space-y-6">
            <RouteBoard from="அடுத்த ஸ்டாப்" to={en ? "Next stop: Solution" : "தீர்வு"} />
            <h2 id="stop-h" className="font-display text-[clamp(36px,6vw,76px)] text-tvk-maroon">
              {t("stopTitle")}
            </h2>
            {stopMessage ? <p className="max-w-xl text-xl text-charcoal">{stopMessage}</p> : null}
            <div className="flex flex-wrap gap-2">
              {["water", "roads", "streetlights", "garbage"].map((slug) => {
                const c = categories.find((x) => x.slug === slug);
                if (!c) return null;
                return (
                  <Link
                    key={slug}
                    href={`/grievance?c=${slug}`}
                    className="inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-ink bg-white px-4 font-semibold hover:bg-yellow-soft"
                  >
                    <CategoryIcon slug={slug} className="size-6" />
                    {en ? c.name_en : c.name_ta}
                  </Link>
                );
              })}
            </div>
            <Button asChild size="lg" className="pressable">
              <Link href="/grievance">{t("stopCta")} →</Link>
            </Button>
            {stats ? (
              <p className="flex items-center gap-2 font-semibold text-leaf-green">
                <span className="relative flex size-3">
                  <span className="absolute inline-flex size-full rounded-full bg-leaf-green motion-safe:animate-pulse-dot" />
                  <span className="relative inline-flex size-3 rounded-full bg-leaf-green" />
                </span>
                {t("resolvedWeek", { n: stats.resolved_this_week })}
              </p>
            ) : null}
          </div>
          <div className="relative mx-auto h-[420px] w-[320px]">
            <div className="absolute inset-x-6 bottom-0 h-40 rounded-t-full bg-tvk-red" />
            {invite ? (
              <>
                <Image
                  src={invite.src}
                  alt=""
                  fill
                  sizes="320px"
                  className="object-contain object-bottom"
                />
                <AiLabel large={election} />
              </>
            ) : (
              <PhotoPlaceholder className="arch size-full" />
            )}
          </div>
        </div>
      </section>

      {/* g) Activities */}
      <section aria-labelledby="act-h" className="py-20">
        <div className="mx-auto max-w-7xl space-y-8 px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="act-h" className="font-display text-[clamp(32px,5vw,60px)] text-tvk-maroon">
              {t("activitiesTitle")}
            </h2>
            <Button asChild variant="outline">
              <Link href="/activities">{(await getTranslations("common"))("seeAll")} →</Link>
            </Button>
          </div>
          {activities.length ? (
            <ul className="grid gap-6 md:grid-cols-3">
              {activities.map((a) => (
                <li key={a.id}>
                  <ActivityCard a={a} locale={locale} kindLabel={tp(a.kind)} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-charcoal">{t("activitiesEmpty")}</p>
          )}
        </div>
      </section>

      {/* h) Know your Kolathur teaser */}
      <section
        aria-labelledby="know-h"
        className="relative overflow-hidden bg-lake-blue text-white"
      >
        <div className="relative h-72 sm:h-96">
          {lake ? (
            <Image src={lake.src} alt={tp("lake")} fill sizes="100vw" className="object-cover" />
          ) : (
            <PhotoPlaceholder className="size-full" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-lake-blue via-lake-blue/30 to-transparent" />
          <Egret animated className="absolute top-10 left-[15%] h-10 w-auto" />
          <Egret animated className="absolute top-20 left-[30%] h-7 w-auto [animation-delay:-5s]" />
          {lake?.ai_generated ? <AiLabel className="top-auto right-3 bottom-3 left-auto" /> : null}
        </div>
        <div className="relative mx-auto max-w-7xl space-y-5 px-5 pb-16 sm:px-8">
          <LakeHorizon className="h-6 w-full [&_path]:stroke-white/60" />
          <h2 id="know-h" className="font-display text-[clamp(32px,5vw,60px)]">
            {t("knowTitle")}
          </h2>
          <p className="max-w-2xl text-lg text-white/90">{t("knowSub")}</p>
          {areas.length ? (
            <div className="space-y-2">
              <p className="text-sm font-bold tracking-wider text-tvk-yellow uppercase">
                {t("areasServe")}
              </p>
              <ul className="flex flex-wrap gap-2">
                {areas.map((a) => (
                  <li
                    key={a.id}
                    className="rounded-full bg-white/15 px-4 py-2 text-sm font-semibold"
                  >
                    {en ? a.name_en : a.name_ta}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <Button asChild variant="secondary">
            <Link href="/kolathur">{t("knowMore")} →</Link>
          </Button>
        </div>
      </section>

      {/* i) Volunteer CTA */}
      <section aria-labelledby="walk-h" className="paper-grain py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 sm:px-8 md:grid-cols-[auto_1fr]">
          <div className="arch relative mx-auto h-[360px] w-[280px] overflow-hidden bg-yellow-soft">
            <Kolam className="absolute inset-0 m-auto size-full opacity-20" />
            {volunteerPhoto ? (
              <>
                <Image
                  src={volunteerPhoto.src}
                  alt=""
                  fill
                  sizes="280px"
                  className="object-contain object-bottom"
                />
                <AiLabel large={election} />
              </>
            ) : (
              <PhotoPlaceholder className="size-full" />
            )}
          </div>
          <div className="space-y-5">
            <h2 id="walk-h" className="font-display text-[clamp(32px,5vw,64px)] text-tvk-maroon">
              {t("walkTitle")}
            </h2>
            <p className="max-w-xl text-lg text-charcoal">{t("walkBody")}</p>
            <Button asChild size="lg" className="pressable">
              <Link href="/volunteer">{t("walkCta")} →</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* j) WhatsApp updates */}
      <section aria-labelledby="wa-h" className="bg-ink py-16 text-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 sm:px-8 md:grid-cols-2">
          <div className="space-y-3">
            <h2 id="wa-h" className="font-display text-[clamp(28px,4vw,48px)] text-tvk-yellow">
              {t("waTitle")}
            </h2>
            <p className="text-lg text-white/85">{t("waBody")}</p>
          </div>
          <SubscribeForm locale={locale} />
        </div>
      </section>
    </>
  );
}

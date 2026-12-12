import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { AiLabel } from "@/components/ai-label";
import { CategoryIcon, RainDrops } from "@/components/kolathur-vectors";
import { Link } from "@/i18n/navigation";
import { getAsset } from "@/lib/assets";

const QUICK = [
  ["water", "குடிநீர்", "Water"],
  ["roads", "சாலை", "Roads"],
  ["drainage", "கழிவுநீர்", "Drainage"],
  ["streetlights", "தெருவிளக்கு", "Streetlights"],
] as const;

/**
 * Photo hero: a real event photo supplied by the office, with the headline painted on a
 * TVK red-and-yellow shop board in a band along the bottom.
 */
export async function Hero({
  electionMode,
  monsoon,
  locale,
  leaderTitle,
}: {
  electionMode: boolean;
  monsoon: boolean;
  locale: string;
  leaderTitle?: string | null;
}) {
  const t = await getTranslations("home");
  const tb = await getTranslations("brand");
  const en = locale === "en";
  const photo = getAsset("hero/tvk-event") ?? getAsset("hero/street-vanakkam");

  return (
    <section
      id="hero"
      aria-labelledby="hero-h"
      className="relative isolate overflow-hidden bg-ink text-white md:h-[100svh] md:min-h-[680px]"
    >
      {/* Photo: on phones it sits on top; on wider screens it fills the hero behind a bottom band */}
      <div className="relative h-[46svh] min-h-[340px] md:absolute md:inset-0 md:h-auto">
        {photo ? (
          <>
            <Image
              src={photo.src}
              alt={t("heroPhotoAlt")}
              fill
              priority
              sizes="100vw"
              className="object-cover object-[44%_30%] md:object-[50%_20%]"
            />
            {photo.ai_generated ? <AiLabel large={electionMode} /> : null}
          </>
        ) : null}
        {/* Legibility: header at the top, content band at the bottom */}
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-ink/75 to-transparent"
        />
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-ink to-transparent md:h-[58%] md:from-ink md:via-ink/70"
        />
      </div>
      {monsoon ? <RainDrops density={36} className="z-0" /> : null}

      <div className="relative z-10 mx-auto flex max-w-7xl flex-col justify-end px-5 pb-10 sm:px-8 md:h-full md:pb-[max(56px,7vh)]">
        <p className="text-xs font-semibold tracking-[0.14em] text-tvk-yellow sm:text-sm">
          {t("eyebrow")}
        </p>
        <div className="mt-4 grid items-end gap-6 md:grid-cols-[auto_1fr] md:gap-10">
          {/* The shop board */}
          <div className="street-board md:max-w-[560px]">
            <span aria-hidden className="street-board-screw left-3" />
            <span aria-hidden className="street-board-screw right-3" />
            <p className="text-sm font-bold text-tvk-yellow">{t("heroBoardTag")}</p>
            <h1
              id="hero-h"
              className="mt-1 text-[clamp(48px,5.4vw,84px)] leading-[1.05] font-extrabold text-white [text-shadow:3px_3px_0_#7a0c14]"
              style={{ fontFamily: "var(--font-display-ta)", fontWeight: 800 }}
            >
              {t("headline")}
            </h1>
            <p
              className="mt-2 border-t-2 border-dashed border-tvk-yellow/60 pt-2 text-[clamp(12px,1.2vw,15px)] tracking-[0.1em] text-white"
              style={{ fontFamily: "var(--font-display-en)" }}
            >
              {t("subline")}
            </p>
            {leaderTitle ? (
              <p className="mt-1 text-sm leading-snug font-semibold text-white/90 sm:text-[15px]">
                {leaderTitle}
              </p>
            ) : null}
          </div>

          <div className="md:pb-1">
            <p className="max-w-xl text-base text-white/90 sm:text-lg">{tb("tagline")}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href="/grievance"
                className="inline-flex h-14 items-center rounded-xl border-[3px] border-ink bg-tvk-yellow px-7 text-lg font-extrabold text-ink shadow-[4px_4px_0_#c8161d] transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
              >
                {t("ctaSubmit")} →
              </Link>
              <Link
                href="/track"
                className="inline-flex h-14 items-center rounded-xl border-[3px] border-white px-7 text-lg font-bold text-white hover:bg-white hover:text-ink"
              >
                {t("ctaTrack")}
              </Link>
            </div>
            <ul className="mt-4 flex flex-wrap gap-2" aria-label={t("catTitle")}>
              {QUICK.map(([slug, ta, enName]) => (
                <li key={slug}>
                  <Link
                    href={`/grievance?c=${slug}`}
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-white/12 px-3 text-sm font-semibold text-white ring-1 ring-white/40 backdrop-blur-[2px] hover:bg-white hover:text-ink"
                  >
                    <span className="flex size-7 items-center justify-center rounded-full bg-white">
                      <CategoryIcon slug={slug} className="size-5" />
                    </span>
                    {en ? enName : ta}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div aria-hidden className="street-stripe absolute inset-x-0 bottom-0 z-10 h-3" />
    </section>
  );
}

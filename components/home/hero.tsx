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
 * Street hero: a full-bleed Kolathur street photo, with the headline painted on a
 * TVK red-and-yellow shop board, like the Tamil signboards in the street behind him.
 */
export async function Hero({
  electionMode,
  monsoon,
  locale,
}: {
  electionMode: boolean;
  monsoon: boolean;
  locale: string;
}) {
  const t = await getTranslations("home");
  const tb = await getTranslations("brand");
  const en = locale === "en";
  const photo = getAsset("hero/street-vanakkam") ?? getAsset("hero/hero-main");

  return (
    <section
      id="hero"
      aria-labelledby="hero-h"
      className="relative isolate overflow-hidden bg-ink text-white md:h-[100svh] md:min-h-[660px]"
    >
      {/* Photo: on phones it sits on top; on wider screens it fills the right of the hero */}
      <div className="relative h-[54svh] min-h-[380px] md:absolute md:inset-0 md:h-auto">
        {photo ? (
          <>
            <Image
              src={photo.src}
              alt={t("heroPhotoAlt")}
              fill
              priority
              sizes="100vw"
              className="object-cover object-[50%_25%] md:object-left"
            />
            <AiLabel large={electionMode} />
          </>
        ) : null}
        {/* Legibility: header at the top, text on the left (desktop) or bottom (phone) */}
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-ink/75 to-transparent"
        />
        <div
          aria-hidden
          className="absolute inset-0 hidden bg-[linear-gradient(90deg,rgba(17,17,17,.72)_0%,rgba(17,17,17,.45)_26%,transparent_46%),linear-gradient(0deg,rgba(17,17,17,.7)_0%,transparent_45%)] md:block"
        />
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-ink to-transparent md:hidden"
        />
      </div>
      {monsoon ? <RainDrops density={36} className="z-0" /> : null}

      <div className="relative z-10 flex flex-col justify-end px-5 pb-10 sm:px-8 md:h-full md:px-[5vw] md:pb-[max(64px,8vh)]">
        <div className="max-w-[560px] md:max-w-[min(36vw,560px)] md:[text-shadow:0_1px_8px_rgba(0,0,0,.6)]">
          <p className="text-xs font-semibold tracking-[0.14em] text-tvk-yellow sm:text-sm">
            {t("eyebrow")}
          </p>

          {/* The shop board */}
          <div className="street-board mt-4">
            <span aria-hidden className="street-board-screw left-3" />
            <span aria-hidden className="street-board-screw right-3" />
            <p className="text-sm font-bold text-tvk-yellow">{t("heroBoardTag")}</p>
            <h1
              id="hero-h"
              className="mt-1 text-[clamp(48px,6vw,96px)] leading-[1.05] font-extrabold text-white [text-shadow:3px_3px_0_#7a0c14]"
              style={{ fontFamily: "var(--font-display-ta)", fontWeight: 800 }}
            >
              {t("headline")}
            </h1>
            <p
              className="mt-2 border-t-2 border-dashed border-tvk-yellow/60 pt-2 text-[clamp(12px,1.3vw,16px)] tracking-[0.1em] text-white"
              style={{ fontFamily: "var(--font-display-en)" }}
            >
              {t("subline")}
            </p>
          </div>

          <p className="mt-5 max-w-xl text-base text-white/90 sm:text-lg">{tb("tagline")}</p>

          <div className="mt-6 flex flex-wrap gap-3">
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

          <ul className="mt-5 flex flex-wrap gap-2" aria-label={t("catTitle")}>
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

      <div aria-hidden className="street-stripe absolute inset-x-0 bottom-0 z-10 h-3" />
    </section>
  );
}

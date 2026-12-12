import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { AiLabel } from "@/components/ai-label";
import { Bunting, Egret, Gopuram, LakeHorizon, RainDrops } from "@/components/kolathur-vectors";
import { Link } from "@/i18n/navigation";
import { getAsset } from "@/lib/assets";
import { HeroHeadline } from "./hero-headline";
import { HeroMotion } from "./hero-motion";

/** Runs before paint: plays the intro once per session unless reduced motion is on. */
const INTRO_SCRIPT = `try{if(!sessionStorage.getItem('ts-intro')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.dataset.intro='1';sessionStorage.setItem('ts-intro','1');setTimeout(function(){delete document.documentElement.dataset.intro},3200)}}catch(e){}`;

export async function Hero({ electionMode, monsoon }: { electionMode: boolean; monsoon: boolean }) {
  const t = await getTranslations("home");
  const sky = getAsset("hero/sky-plate");
  const clouds = getAsset("hero/clouds-front");
  const birds = getAsset("hero/birds");
  const main = getAsset("hero/hero-main");
  const profile = getAsset("hero/hero-profile");
  const wave = getAsset("hero/hero-wave");

  return (
    // Fixed wrapper doubles as GSAP's pin spacer, so pinning never re-parents the hero (which
    // would count as a fresh paint and push Largest Contentful Paint back).
    <div id="hero-pin">
      <section
        id="hero"
        aria-labelledby="hero-h"
        className="hero relative isolate h-[100svh] min-h-[640px] overflow-hidden bg-ink text-white"
      >
        <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />

        {/* 1. Living sky */}
        <div data-depth="0.15" className="hero-layer hero-sky absolute inset-0 -z-30">
          {sky ? (
            <Image
              src={sky.src}
              alt=""
              fill
              priority
              sizes="100vw"
              className="hero-kenburns object-cover"
            />
          ) : (
            <div className="hero-kenburns absolute inset-0 bg-[linear-gradient(180deg,#5f9fae_0%,#8fc3cc_38%,#e8eee6_70%,#f3c97a_100%)]" />
          )}
          {clouds ? (
            <>
              <div className="hero-drift-slow absolute inset-0 opacity-90">
                <Image src={clouds.src} alt="" fill sizes="100vw" className="object-cover" />
              </div>
              <div className="hero-drift-fast absolute inset-0 opacity-60">
                <Image
                  src={clouds.src}
                  alt=""
                  fill
                  sizes="100vw"
                  className="scale-x-[-1] object-cover"
                />
              </div>
            </>
          ) : (
            <div aria-hidden className="hero-drift-slow absolute inset-0">
              <span className="absolute top-[12%] left-[8%] h-24 w-72 rounded-full bg-white/70 blur-2xl" />
              <span className="absolute top-[22%] left-[55%] h-28 w-96 rounded-full bg-white/60 blur-2xl" />
              <span className="absolute top-[6%] left-[78%] h-20 w-60 rounded-full bg-white/50 blur-2xl" />
            </div>
          )}
          <div aria-hidden className="hero-birds absolute top-[14%] left-[10%] w-[40%]">
            {birds ? (
              <Image
                src={birds.src}
                alt=""
                width={birds.width}
                height={birds.height}
                className="h-auto w-full"
              />
            ) : (
              <div className="flex gap-10">
                <Egret animated className="h-8 w-auto" />
                <Egret animated className="mt-6 h-6 w-auto [animation-delay:-4s]" />
                <Egret animated className="mt-2 h-5 w-auto [animation-delay:-7s]" />
              </div>
            )}
          </div>
        </div>

        {/* 2. Crimson sun-disc */}
        <div
          data-depth="0.3"
          aria-hidden
          className="hero-layer hero-sun absolute top-[46%] left-1/2 -z-20 aspect-square w-[min(78vmin,760px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_45%_40%,#E01B24_0%,#C8161D_55%,#8E0E14_100%)] shadow-[0_0_120px_rgba(224,27,36,.45)]"
        >
          <div className="paper-grain absolute inset-0 rounded-full opacity-60" />
        </div>
        <div
          aria-hidden
          className="absolute top-[30%] left-[62%] -z-20 size-64 rounded-full bg-tvk-yellow/40 blur-3xl"
        />

        {/* 3. Portraits (B&W) */}
        {profile ? (
          <div
            data-depth="0.5"
            className="hero-layer hero-portrait hero-p1 absolute bottom-0 -left-[14%] -z-10 h-[95vh] w-[min(64vh,48vw)] max-sm:-left-[30%] max-sm:h-[62vh] max-sm:w-[70vw] max-sm:opacity-60"
          >
            <Image
              src={profile.src}
              alt=""
              fill
              sizes="(max-width: 640px) 70vw, 48vw"
              className="hero-bw [mask-image:linear-gradient(to_bottom,transparent_0%,#000_22%)] object-contain object-bottom"
            />
            {electionMode ? <AiLabel large /> : null}
          </div>
        ) : null}
        {main ? (
          <div
            data-depth="0.65"
            className="hero-layer hero-portrait hero-p2 absolute bottom-0 left-1/2 -z-10 h-[88vh] w-[min(70vh,60vw)] -translate-x-[38%] max-sm:h-[70vh] max-sm:w-[100vw] max-sm:-translate-x-[40%]"
          >
            <Image
              src={main.src}
              alt={t("subline")}
              fill
              priority
              sizes="(max-width: 640px) 100vw, 60vw"
              className="hero-bw object-contain object-bottom"
            />
            {electionMode ? <AiLabel large /> : null}
          </div>
        ) : null}
        {wave ? (
          <div
            data-depth="0.55"
            className="hero-layer hero-portrait hero-p3 absolute right-0 bottom-0 -z-10 hidden h-[60vh] w-[40vh] md:block"
          >
            <Image
              src={wave.src}
              alt=""
              fill
              sizes="40vh"
              className="hero-bw object-contain object-bottom"
            />
            {electionMode ? <AiLabel large /> : null}
          </div>
        ) : null}

        {/* 4. Kolathur accents in full colour */}
        <div aria-hidden className="hero-accents pointer-events-none absolute inset-0 -z-10">
          <Bunting
            animated
            className="hero-bunting absolute top-[13%] -right-[8%] h-10 w-[60%] origin-top-right rotate-[-8deg]"
          />
          <div className="absolute inset-x-0 bottom-[10%] flex items-end justify-between px-[4%] opacity-80 [&_svg]:stroke-white/80">
            <Gopuram className="h-20 w-auto max-sm:hidden" />
            <Gopuram className="mr-auto ml-6 h-12 w-auto max-sm:hidden" />
          </div>
          <LakeHorizon className="absolute inset-x-0 bottom-[9%] h-8 w-full [&_path]:stroke-sky-teal" />
          <Egret animated className="absolute right-[12%] bottom-[22%] h-10 w-auto max-sm:hidden" />
        </div>
        {monsoon ? <RainDrops density={40} className="-z-10" /> : null}

        {/* 5. Bottom gradient + content */}
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 -z-0 h-[62%] bg-gradient-to-t from-ink via-ink/80 to-transparent"
        />
        <div className="hero-content relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-5 pb-[max(96px,10vh)] sm:px-8">
          <span aria-hidden className="mb-4 block h-1.5 w-20 bg-tvk-yellow" />
          <p className="text-xs font-semibold tracking-[0.18em] text-tvk-yellow sm:text-sm">
            {t("eyebrow")}
          </p>
          <HeroHeadline id="hero-h" text={t("headline")} />
          <p
            className="mt-2 text-[clamp(14px,2vw,22px)] font-semibold tracking-[0.12em]"
            style={{ fontFamily: "var(--font-display-en)" }}
          >
            {t("subline")}
          </p>
          <p className="mt-3 max-w-xl text-base text-white/90 sm:text-lg">
            {/* tagline */}
            {(await getTranslations("brand"))("tagline")}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/grievance"
              className="pressable inline-flex h-14 items-center rounded-full bg-tvk-red px-7 text-lg font-bold text-white hover:bg-tvk-red-deep"
            >
              {t("ctaSubmit")}
            </Link>
            <Link
              href="/track"
              className="inline-flex h-14 items-center rounded-full border-2 border-white px-7 text-lg font-bold text-white hover:bg-white hover:text-ink"
            >
              {t("ctaTrack")}
            </Link>
          </div>
        </div>

        {/* One label for the portraits in normal mode; election mode labels each image at ≥10% of its area */}
        {!electionMode && (main || profile || wave) ? (
          <AiLabel className="top-[calc(var(--header-h)+12px)] right-3 bottom-auto left-auto z-30 sm:right-6" />
        ) : null}

        {/* 6. Overlays */}
        <div aria-hidden className="film-grain pointer-events-none absolute inset-0 z-20" />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-20 shadow-[inset_0_0_180px_rgba(0,0,0,.55)]"
        />
        <div aria-hidden className="hero-letterbox pointer-events-none absolute inset-0 z-30" />

        <HeroMotion />
      </section>
    </div>
  );
}

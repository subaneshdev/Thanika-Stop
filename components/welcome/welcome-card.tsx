"use client";

import { ArrowRight, X } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";
import { AiLabel } from "@/components/ai-label";
import { CategoryIcon } from "@/components/kolathur-vectors";
import { Link, usePathname } from "@/i18n/navigation";
import type { AssetEntry } from "@/lib/assets";
import { cn } from "@/lib/utils";
import { lines } from "./lines";

const STORAGE_KEY = "ts-welcome-dismissed";
const HIDDEN_ON = ["/grievance", "/track"];
const QUICK = ["water", "roads", "drainage", "streetlights"] as const;

type Mode = "idle" | "card" | "chip";

function readDismissed() {
  try {
    return localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function writeDismissed() {
  try {
    localStorage.setItem(STORAGE_KEY, "1");
  } catch {
    /* private mode: the card will show again next visit, which is fine */
  }
}

/**
 * First-visit welcome from the office of MTC N. Thanika. Still photos and CSS motion only:
 * no video, no animated face, no generated voice. Non-modal (aria-modal="false"), so the page
 * stays usable behind it. After dismissal it collapses into a small floating guide chip.
 */
export function WelcomeCard({
  text,
  categoryNames,
  vanakkam,
  invite,
  chipFace,
  audioSrc,
  electionMode,
}: {
  text: string;
  categoryNames: Record<string, string>;
  vanakkam: AssetEntry | null;
  invite: AssetEntry | null;
  chipFace: AssetEntry | null;
  audioSrc?: string | null;
  electionMode: boolean;
}) {
  const t = useTranslations("welcome");
  const pathname = usePathname();
  const hidden = HIDDEN_ON.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  const [mode, setMode] = useState<Mode>("idle");
  const [chipOpen, setChipOpen] = useState(false);
  const [inviting, setInviting] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const chipRef = useRef<HTMLButtonElement>(null);
  const focusOnOpen = useRef(false);
  const touchY = useRef<number | null>(null);

  // First visit: wait for the hero intro, then slide in. Returning visitors get the chip.
  useEffect(() => {
    if (readDismissed()) {
      setMode("chip");
      return;
    }
    const intro = document.documentElement.dataset.intro === "1";
    const id = window.setTimeout(() => setMode("card"), intro ? 4400 : 1200);
    return () => window.clearTimeout(id);
  }, []);

  const dismiss = useCallback(() => {
    writeDismissed();
    setMode("chip");
    setChipOpen(false);
    // Return focus to the chip only if focus was inside the card.
    if (cardRef.current?.contains(document.activeElement)) {
      requestAnimationFrame(() => chipRef.current?.focus());
    }
  }, []);

  useEffect(() => {
    if (mode !== "card") return;
    if (focusOnOpen.current) {
      focusOnOpen.current = false;
      headingRef.current?.focus();
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mode, dismiss]);

  if (hidden || mode === "idle") return null;

  if (mode === "chip") {
    return (
      <div className="fixed right-4 bottom-[calc(76px+env(safe-area-inset-bottom))] z-40 flex items-center gap-2 md:right-6 md:bottom-6">
        {chipOpen && (
          <Link
            href="/grievance"
            className="pressable rounded-full bg-tvk-red px-4 py-3 text-sm font-bold text-white shadow-warm motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-right-4"
          >
            {t("chip")}
            <ArrowRight aria-hidden className="ml-1 inline size-4" />
          </Link>
        )}
        <button
          ref={chipRef}
          type="button"
          aria-expanded={chipOpen}
          aria-label={chipOpen ? t("chipOpen") : t("chip")}
          onClick={() => {
            if (chipOpen) {
              focusOnOpen.current = true;
              setChipOpen(false);
              setMode("card");
            } else {
              setChipOpen(true);
            }
          }}
          className="pressable relative size-14 shrink-0 overflow-hidden rounded-full bg-yellow-soft shadow-warm ring-4 ring-tvk-yellow"
        >
          {chipFace ? (
            <Image
              src={chipFace.src}
              alt=""
              fill
              sizes="56px"
              className="object-cover object-top"
            />
          ) : (
            <CategoryIcon slug="other" className="m-auto size-8 text-tvk-red" />
          )}
          {chipFace?.ai_generated && (
            <span
              title="AI-generated image · AI உருவாக்கிய படம்"
              className={cn(
                "absolute inset-x-0 bottom-0 bg-ink/80 text-center font-bold text-white",
                electionMode
                  ? "h-[34%] text-[10px] leading-[19px]"
                  : "h-[26%] text-[8px] leading-[15px]",
              )}
            >
              AI
              <span className="sr-only"> generated image · AI உருவாக்கிய படம்</span>
            </span>
          )}
          {!chipOpen && (
            <span aria-hidden className="absolute top-0.5 right-0.5 flex size-3.5">
              <span className="absolute inline-flex size-full rounded-full bg-tvk-red opacity-75 motion-safe:animate-ping" />
              <span className="relative inline-flex size-3.5 rounded-full border-2 border-white bg-tvk-red" />
            </span>
          )}
        </button>
      </div>
    );
  }

  const sentences = lines(text);

  return (
    <div
      ref={cardRef}
      role="dialog"
      aria-modal="false"
      aria-labelledby="welcome-title"
      onTouchStart={(e) => (touchY.current = e.touches[0]?.clientY ?? null)}
      onTouchEnd={(e) => {
        const start = touchY.current;
        const end = e.changedTouches[0]?.clientY;
        touchY.current = null;
        if (start != null && end != null && end - start > 80) dismiss();
      }}
      className={cn(
        "fixed inset-x-0 bottom-0 z-50 max-h-[88dvh] overflow-y-auto rounded-t-[28px] bg-white px-5 pt-28 pb-[calc(20px+env(safe-area-inset-bottom))] shadow-[0_-12px_40px_rgba(122,12,20,0.18)]",
        "md:inset-x-auto md:right-6 md:bottom-6 md:w-[400px] md:overflow-visible md:rounded-[28px] md:pb-5",
        "motion-safe:animate-in motion-safe:duration-500 motion-safe:slide-in-from-bottom-10 motion-safe:fade-in",
      )}
    >
      {/* drag handle (mobile) */}
      <span
        aria-hidden
        className="absolute top-2 left-1/2 h-1.5 w-12 -translate-x-1/2 rounded-full bg-silver md:hidden"
      />

      {/* photo rising out of a red semicircle "sun" */}
      <div
        aria-hidden={!vanakkam}
        className="absolute inset-x-0 top-0 flex h-28 justify-center md:-top-24 md:h-52"
      >
        <span className="absolute bottom-0 h-16 w-32 rounded-t-full bg-tvk-red md:h-24 md:w-48" />
        <div className="relative h-full w-56 overflow-hidden md:w-60">
          {vanakkam ? (
            <>
              <Image
                src={vanakkam.src}
                alt={vanakkam.alt_ta ?? ""}
                fill
                sizes="192px"
                priority={false}
                className={cn(
                  "object-contain object-bottom transition-opacity duration-500 motion-safe:animate-in motion-safe:duration-700 motion-safe:slide-in-from-bottom-8",
                  inviting && invite ? "opacity-0" : "opacity-100",
                )}
              />
              {invite && (
                <Image
                  src={invite.src}
                  alt=""
                  fill
                  sizes="192px"
                  className={cn(
                    "object-contain object-bottom transition-opacity duration-500",
                    inviting ? "opacity-100" : "opacity-0",
                  )}
                />
              )}
              {(vanakkam.ai_generated || invite?.ai_generated) && (
                <AiLabel
                  large={electionMode}
                  className={
                    electionMode
                      ? ""
                      : "bottom-1 left-1/2 -translate-x-1/2 text-[10px] whitespace-nowrap"
                  }
                />
              )}
            </>
          ) : null}
        </div>
      </div>

      <button
        type="button"
        onClick={dismiss}
        aria-label={t("close")}
        className="absolute top-3 right-3 z-20 grid size-10 place-items-center rounded-full bg-paper text-ink hover:bg-yellow-soft"
      >
        <X aria-hidden className="size-5" />
      </button>

      <h2
        id="welcome-title"
        ref={headingRef}
        tabIndex={-1}
        className="font-display text-2xl font-bold text-tvk-maroon outline-none"
      >
        {t("hello")}
      </h2>

      <div className="mt-2 space-y-1 text-[15px] leading-relaxed text-charcoal md:text-sm">
        {sentences.map((l, i) => (
          <p
            key={i}
            className="motion-safe:animate-in motion-safe:duration-500 motion-safe:fill-mode-both motion-safe:fade-in motion-safe:slide-in-from-bottom-1"
            style={{ animationDelay: `${300 + i * 260}ms` }}
          >
            {l}
          </p>
        ))}
      </div>

      <p className="mt-3 font-signature text-lg text-tvk-red">{t("signature")}</p>

      {audioSrc && (
        <audio
          controls
          preload="none"
          src={audioSrc}
          className="mt-3 w-full"
          aria-label={t("listen")}
        >
          <track kind="captions" />
        </audio>
      )}

      <nav aria-label={t("quick")} className="mt-4 grid grid-cols-4 gap-2">
        {QUICK.map((slug) => (
          <Link
            key={slug}
            href={{ pathname: "/grievance", query: { c: slug } }}
            className="pressable flex flex-col items-center gap-1 rounded-xl bg-paper px-1 py-2 text-center text-[11px] leading-tight font-semibold text-ink hover:bg-yellow-soft"
          >
            <CategoryIcon slug={slug} className="size-7 text-tvk-red" />
            <span className="line-clamp-2">{categoryNames[slug] ?? slug}</span>
          </Link>
        ))}
      </nav>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row-reverse">
        <Link
          href="/grievance"
          onMouseEnter={() => setInviting(true)}
          onMouseLeave={() => setInviting(false)}
          onFocus={() => setInviting(true)}
          onBlur={() => setInviting(false)}
          onClick={writeDismissed}
          className="pressable inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-tvk-red px-5 font-bold text-white shadow-warm hover:bg-tvk-red-deep"
        >
          {t("cta")}
          <ArrowRight aria-hidden className="size-4" />
        </Link>
        <button
          type="button"
          onClick={dismiss}
          className="min-h-12 rounded-full px-5 font-semibold text-charcoal hover:bg-paper"
        >
          {t("later")}
        </button>
      </div>
    </div>
  );
}

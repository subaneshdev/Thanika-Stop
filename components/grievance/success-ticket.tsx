"use client";

import { Download, MessageCircle, Plus, Ticket } from "lucide-react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { AiLabel } from "@/components/ai-label";
import { BusTicket } from "@/components/bus-ticket";
import { Kolam } from "@/components/kolathur-vectors";
import { PhotoPlaceholder } from "@/components/photo-placeholder";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { getAsset } from "@/lib/assets";
import { publicEnv } from "@/lib/env";

export function SuccessTicket({
  ticketNo,
  createdAt,
  category,
  area,
  message,
  electionMode,
  onAnother,
}: {
  ticketNo: string;
  createdAt: string;
  category: string;
  area: string;
  message: string;
  electionMode?: boolean;
  onAnother: () => void;
}) {
  const t = useTranslations("success");
  const locale = useLocale();
  const ref = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const portrait = getAsset("welcome/welcome-vanakkam");
  const trackUrl = `${publicEnv.siteUrl}/${locale}/track?t=${encodeURIComponent(ticketNo)}`;
  const share = `https://wa.me/?text=${encodeURIComponent(t("shareText", { ticket: ticketNo, url: trackUrl }))}`;

  useEffect(() => {
    headingRef.current?.focus();
    try {
      navigator.vibrate?.(30);
    } catch {
      /* not supported */
    }
  }, []);

  async function download() {
    if (!ref.current) return;
    const { toPng } = await import("html-to-image");
    const dataUrl = await toPng(ref.current, { pixelRatio: 2, backgroundColor: "#fffdf6" });
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = `${ticketNo}.png`;
    a.click();
  }

  return (
    <section
      className="grid items-center gap-10 md:grid-cols-[1fr_auto]"
      aria-labelledby="success-h"
    >
      <div className="space-y-5">
        <h2
          id="success-h"
          ref={headingRef}
          tabIndex={-1}
          className="font-display text-[clamp(30px,5vw,52px)] text-tvk-maroon outline-none"
        >
          {t("title")}
        </h2>
        <p className="max-w-lg text-lg text-charcoal">{t("body")}</p>
        <div className="flex items-end gap-4">
          <div className="arch relative h-44 w-36 shrink-0 overflow-hidden bg-yellow-soft">
            {portrait ? (
              <>
                <Image
                  src={portrait.src}
                  alt=""
                  fill
                  sizes="144px"
                  className="object-cover object-top"
                />
                <AiLabel large={electionMode} />
              </>
            ) : (
              <PhotoPlaceholder className="size-full" />
            )}
          </div>
          <p className="mb-2 rounded-card bg-white p-4 font-semibold shadow-warm">{message}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button onClick={download} variant="secondary">
            <Download aria-hidden />
            {t("download")}
          </Button>
          <Button asChild variant="outline">
            <a href={share} target="_blank" rel="noopener noreferrer">
              <MessageCircle aria-hidden />
              {t("share")}
            </a>
          </Button>
          <Button asChild className="pressable">
            <Link href={`/track?t=${encodeURIComponent(ticketNo)}`}>
              <Ticket aria-hidden />
              {t("trackNow")}
            </Link>
          </Button>
          <Button variant="ghost" onClick={onAnother}>
            <Plus aria-hidden />
            {t("another")}
          </Button>
        </div>
      </div>
      <div className="relative mx-auto flex w-full max-w-[420px] justify-center p-10">
        <Kolam animated className="absolute inset-0 m-auto size-full opacity-35" />
        <BusTicket
          ref={ref}
          ticketNo={ticketNo}
          issuedAt={createdAt}
          category={category}
          area={area}
          locale={locale}
          className="relative"
        />
      </div>
    </section>
  );
}

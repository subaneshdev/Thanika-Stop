import Image from "next/image";
import { AiLabel } from "@/components/ai-label";
import { PhotoPlaceholder } from "@/components/photo-placeholder";
import { getAsset } from "@/lib/assets";
import { cn } from "@/lib/utils";

export type GuideStep = { image: string; message: string };

/**
 * Still photo of MTC N. Thanika + a one-line, office-approved CMS message per step.
 * Sticky left panel on desktop, compact strip on mobile. Photos only, no animation of the face.
 */
export function FormGuide({
  steps,
  current,
  electionMode,
}: {
  steps: GuideStep[];
  current: number;
  electionMode?: boolean;
}) {
  const s = steps[current] ?? steps[0];
  if (!s) return null;
  const asset = getAsset(s.image);
  return (
    <aside
      aria-label="Guide"
      className="flex items-center gap-4 rounded-card bg-white p-3 shadow-warm lg:sticky lg:top-[calc(var(--header-h)+24px)] lg:flex-col lg:items-stretch lg:self-start lg:p-5"
    >
      <div
        className={cn(
          "arch relative shrink-0 overflow-hidden bg-yellow-soft",
          "h-24 w-20 lg:h-80 lg:w-full",
        )}
      >
        {asset ? (
          <>
            <Image
              key={s.image}
              src={asset.src}
              alt=""
              fill
              sizes="(min-width: 1024px) 280px, 80px"
              className="object-cover object-top motion-safe:animate-in motion-safe:fade-in"
            />
            <AiLabel large={electionMode} className="hidden lg:flex" />
          </>
        ) : (
          <PhotoPlaceholder className="size-full [&_span]:hidden lg:[&_span]:block" />
        )}
      </div>
      <p aria-live="polite" className="text-base leading-snug font-semibold text-ink lg:text-lg">
        {s.message}
      </p>
    </aside>
  );
}

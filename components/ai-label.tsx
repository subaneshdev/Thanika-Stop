import { cn } from "@/lib/utils";

/**
 * Label on every AI-generated image of MTC N. Thanika.
 * `large` (election mode) scales the label to cover ≥10% of the image area.
 */
export function AiLabel({ large, className }: { large?: boolean; className?: string }) {
  return (
    <span
      className={cn(
        "pointer-events-none absolute z-10 flex items-center justify-center rounded-md bg-ink/80 text-center font-semibold text-white",
        large
          ? "inset-x-0 bottom-0 min-h-[12%] rounded-none px-3 py-2 text-[13px] leading-tight sm:text-base"
          : "bottom-2 left-2 px-2 py-1 text-[11px] leading-tight",
        className,
      )}
    >
      AI-generated image · AI உருவாக்கிய படம்
    </span>
  );
}

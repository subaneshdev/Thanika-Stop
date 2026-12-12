import { cn } from "@/lib/utils";

/**
 * Disclosure on every AI-generated image of MTC N. Thanika.
 * Normal mode: no overlay on the photo; the disclosure stays in the accessible name of the image
 * area and in the site footer note. Election mode (`large`): a visible band covering ≥10% of the
 * image, as election-period rules for AI content require.
 */
export function AiLabel({ large, className }: { large?: boolean; className?: string }) {
  if (!large) return <span className="sr-only">AI-generated image · AI உருவாக்கிய படம்</span>;
  return (
    <span
      className={cn(
        "pointer-events-none absolute inset-x-0 bottom-0 z-10 flex min-h-[12%] items-center justify-center bg-ink/80 px-3 py-2 text-center text-[13px] leading-tight font-semibold text-white sm:text-base",
        className,
      )}
    >
      AI-generated image · AI உருவாக்கிய படம்
    </span>
  );
}

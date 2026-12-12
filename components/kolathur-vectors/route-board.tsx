import { cn } from "@/lib/utils";
import { YELLOW } from "./base";

/**
 * MTC-style route board used as a section header, e.g. "Route 46 · Kolathur ➜ தீர்வு".
 * Real text (not SVG) so it stays translatable and readable by screen readers.
 */
export function RouteBoard({
  route = "46",
  from,
  to,
  className,
}: {
  route?: string;
  from: string;
  to: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "inline-flex max-w-full items-stretch overflow-hidden rounded-[10px] border-2 border-ink bg-ink text-white shadow-warm",
        className,
      )}
    >
      <span
        className="flex items-center px-3 font-mono text-lg font-bold text-ink"
        style={{ background: YELLOW }}
      >
        {route}
      </span>
      <span className="flex min-w-0 flex-wrap items-center gap-x-2 px-4 py-2 font-semibold">
        <span>{from}</span>
        <span aria-hidden className="text-tvk-yellow">
          ➜
        </span>
        <span className="text-tvk-yellow">{to}</span>
      </span>
    </div>
  );
}

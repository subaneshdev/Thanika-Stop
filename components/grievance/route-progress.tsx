import { Bus } from "@/components/kolathur-vectors";
import { cn } from "@/lib/utils";

/** Progress bar drawn as a bus route with stops; the bus sits at the current stop. */
export function RouteProgress({
  steps,
  current,
  label,
}: {
  steps: string[];
  current: number;
  label: string;
}) {
  const pct = steps.length > 1 ? (current / (steps.length - 1)) * 100 : 0;
  return (
    <div className="w-full" role="group" aria-label={label}>
      <p className="sr-only" aria-live="polite">
        {label}
      </p>
      <div className="relative mx-5 h-14">
        <div className="route-line absolute inset-x-0 top-9 h-2 opacity-40" aria-hidden />
        <div
          className="absolute top-9 left-0 h-2 rounded-full bg-tvk-red transition-[width] duration-500"
          style={{ width: `${pct}%` }}
          aria-hidden
        />
        <div
          className="absolute top-0 -ml-6 transition-[left] duration-500 ease-out"
          style={{ left: `${pct}%` }}
          aria-hidden
        >
          <Bus key={current} animated className="h-8 w-12" />
        </div>
      </div>
      <ol className="mt-1 flex justify-between">
        {steps.map((s, i) => (
          <li
            key={s}
            className="flex w-20 flex-col items-center gap-1 text-center first:items-start last:items-end"
          >
            <span
              aria-hidden
              className={cn(
                "-mt-7 size-5 rounded-full border-[3px] border-ink transition-colors",
                i <= current ? "bg-tvk-yellow" : "bg-white",
              )}
            />
            <span
              className={cn(
                "text-sm font-semibold",
                i === current ? "text-tvk-red-deep" : "text-charcoal",
              )}
              aria-current={i === current ? "step" : undefined}
            >
              {s}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

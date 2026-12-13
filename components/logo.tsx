import { BusStopSign } from "@/components/kolathur-vectors";
import { cn } from "@/lib/utils";

export function Logo({ className, inverted }: { className?: string; inverted?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <BusStopSign className="h-8 w-auto shrink-0 sm:h-10" />
      <span
        className={cn(
          "text-[1.05rem] leading-none whitespace-nowrap min-[400px]:text-[1.2rem] sm:text-[1.45rem]",
          inverted ? "text-white" : "text-tvk-maroon",
        )}
        style={{ fontFamily: "var(--font-display-ta)", textTransform: "none", fontWeight: 800 }}
      >
        கொளத்தூர் <span className="max-[399px]:mt-0.5 max-[399px]:block">குரல்</span>
      </span>
    </span>
  );
}

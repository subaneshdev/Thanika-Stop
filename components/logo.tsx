import { BusStopSign } from "@/components/kolathur-vectors";
import { cn } from "@/lib/utils";

export function Logo({ className, inverted }: { className?: string; inverted?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <BusStopSign className="h-9 w-auto sm:h-10" />
      <span
        className={cn(
          "text-[1.2rem] leading-none whitespace-nowrap sm:text-[1.45rem]",
          inverted ? "text-white" : "text-tvk-maroon",
        )}
        style={{ fontFamily: "var(--font-display-ta)", textTransform: "none", fontWeight: 800 }}
      >
        தணிகா ஸ்டாப்
      </span>
    </span>
  );
}

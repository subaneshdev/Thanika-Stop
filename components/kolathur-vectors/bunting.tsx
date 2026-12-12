import { cn } from "@/lib/utils";
import { Svg, RED, YELLOW, type VectorProps } from "./base";

/** Festival bunting strip (red / white / yellow) that sways gently. */
export function Bunting({ animated, className, ...p }: VectorProps) {
  const colors = [RED, "#fff", YELLOW];
  return (
    <Svg
      viewBox="0 0 400 40"
      preserveAspectRatio="none"
      className={cn(animated && "origin-top motion-safe:animate-sway", className)}
      {...p}
    >
      <path d="M0 6c100 10 300 10 400 0" />
      {Array.from({ length: 16 }, (_, i) => {
        const x = 6 + i * 25;
        const y = 6 + Math.sin((i / 15) * Math.PI) * 8;
        return (
          <path key={i} d={`M${x} ${y}l10 22 10-22Z`} fill={colors[i % 3]} strokeWidth={1.5} />
        );
      })}
    </Svg>
  );
}

/** Bunting used as a full-width divider between sections. */
export function BuntingDivider({ className }: { className?: string }) {
  return (
    <div className={cn("w-full overflow-hidden", className)} aria-hidden>
      <Bunting animated className="h-8 w-full" />
    </div>
  );
}

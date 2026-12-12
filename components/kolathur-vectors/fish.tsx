import { cn } from "@/lib/utils";
import { Svg, RED, YELLOW, type VectorProps } from "./base";

/** Ornamental goldfish: Kolathur's fish market. */
export function Fish({ animated, className, ...p }: VectorProps) {
  return (
    <Svg
      viewBox="0 0 64 40"
      className={cn(animated && "motion-safe:animate-swim", className)}
      {...p}
    >
      <path d="M8 20c6-9 17-13 28-11 6 1 10 5 13 11-3 6-7 10-13 11-11 2-22-2-28-11Z" fill={RED} />
      <path d="M49 20c3-5 7-8 12-9-2 5-2 13 0 18-5-1-9-4-12-9Z" fill={YELLOW} />
      <path d="M26 10c3-4 8-6 12-5-1 2-2 4-2 6" />
      <path d="M28 31c2 3 5 4 8 4" />
      <path d="M30 14c-2 4-2 8 0 12" opacity=".7" />
      <circle cx="16" cy="18" r="1.6" fill="#111" stroke="none" />
      <path d="M11 23c1.5 1 3 1 4.5 0.4" />
    </Svg>
  );
}

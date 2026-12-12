import { cn } from "@/lib/utils";
import { Svg, RED, YELLOW, type VectorProps } from "./base";

/** MTC city bus, side view. `animated` makes it honk (tiny bounce) once. */
export function Bus({ animated, className, ...p }: VectorProps) {
  return (
    <Svg
      viewBox="0 0 120 64"
      className={cn(animated && "motion-safe:animate-honk", className)}
      {...p}
    >
      <path
        d="M6 46V16c0-5 3-8 8-8h86c7 0 12 5 14 12l3 14v12c0 2-1 3-3 3H9c-2 0-3-1-3-3Z"
        fill={RED}
      />
      <path d="M6 34h111" />
      <path d="M8 38h108" stroke={YELLOW} strokeWidth={4} />
      <rect x="14" y="14" width="16" height="14" rx="2" fill="#fff" />
      <rect x="34" y="14" width="16" height="14" rx="2" fill="#fff" />
      <rect x="54" y="14" width="16" height="14" rx="2" fill="#fff" />
      <rect x="74" y="14" width="12" height="26" rx="2" fill="#fff" />
      <path d="M92 14h10c3 0 6 3 7 6l2 8H92Z" fill="#fff" />
      <circle cx="26" cy="50" r="7" fill="#111" />
      <circle cx="26" cy="50" r="2.5" fill="#fff" />
      <circle cx="94" cy="50" r="7" fill="#111" />
      <circle cx="94" cy="50" r="2.5" fill="#fff" />
      <path d="M113 40h4" stroke={YELLOW} strokeWidth={3} />
    </Svg>
  );
}

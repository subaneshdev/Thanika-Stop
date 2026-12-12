import { cn } from "@/lib/utils";
import { Svg, RED, type VectorProps } from "./base";

/**
 * Doorstep kolam: a dot grid with looping lines.
 * `animated` draws the line once (used around the success ticket).
 */
export function Kolam({ animated, className, ...p }: VectorProps) {
  const dots: [number, number][] = [];
  for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) dots.push([20 + c * 20, 20 + r * 20]);
  return (
    <Svg viewBox="0 0 120 120" className={cn("kolam", className)} {...p}>
      {dots.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="1.8" fill="#111" stroke="none" />
      ))}
      <path
        className={cn(animated && "kolam-draw")}
        pathLength={1}
        stroke={RED}
        d="M60 10c14 0 20 10 20 20s10 20 20 20 10 6 10 10-4 10-10 10-20 10-20 20-6 20-20 20-20-10-20-20-10-20-20-20S10 64 10 60s4-10 10-10 20-10 20-20 6-20 20-20Z"
      />
      <path
        className={cn(animated && "kolam-draw kolam-draw-2")}
        pathLength={1}
        d="M60 40c6 0 10 4 10 10s4 10 10 10-4 10-10 10-10 4-10 10-4-10-10-10-10-4-10-10 4-10 10-10 10-4 10-10Z"
      />
      <style>{`
        .kolam-draw{stroke-dasharray:1;stroke-dashoffset:1;animation:kolam-draw 2.4s ease forwards}
        .kolam-draw-2{animation-delay:.6s}
        @keyframes kolam-draw{to{stroke-dashoffset:0}}
        @media (prefers-reduced-motion: reduce){.kolam-draw{animation:none;stroke-dashoffset:0}}
      `}</style>
    </Svg>
  );
}

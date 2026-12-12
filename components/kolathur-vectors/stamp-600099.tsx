import { useId } from "react";
import { Svg, type VectorProps } from "./base";

/** Rubber-stamp style "KOLATHUR 600099" badge. */
export function Stamp600099({ className, ...p }: VectorProps) {
  const arcId = `stamp-arc-${useId().replace(/:/g, "")}`;
  return (
    <Svg viewBox="0 0 100 100" className={className} stroke="var(--tvk-maroon)" {...p}>
      <g transform="rotate(-12 50 50)" opacity=".85">
        <circle cx="50" cy="50" r="44" strokeWidth={3} strokeDasharray="2 1.2" />
        <circle cx="50" cy="50" r="36" />
        <path id={arcId} d="M18 50a32 32 0 0 1 64 0" stroke="none" />
        <text
          fill="var(--tvk-maroon)"
          stroke="none"
          fontSize="10"
          fontWeight="700"
          letterSpacing="2"
          fontFamily="var(--font-mono)"
        >
          <textPath href={`#${arcId}`} startOffset="50%" textAnchor="middle">
            KOLATHUR
          </textPath>
        </text>
        <text
          x="50"
          y="60"
          textAnchor="middle"
          fill="var(--tvk-maroon)"
          stroke="none"
          fontSize="17"
          fontWeight="700"
          fontFamily="var(--font-mono)"
        >
          600099
        </text>
        <path d="M30 68h40" />
      </g>
    </Svg>
  );
}

import type { ComponentType } from "react";
import { Svg, RED, YELLOW, MAROON, type VectorProps } from "./base";
import { WaterPot } from "./water-pot";
import { Streetlight } from "./streetlight";

/* Category icons in the same hand-drawn line style. Keyed by category slug. */

function Drainage(p: VectorProps) {
  return (
    <Svg viewBox="0 0 48 48" {...p}>
      <rect x="8" y="10" width="32" height="20" rx="3" fill="#fff" />
      <path d="M14 10v20M20 10v20M26 10v20M32 10v20" />
      <path d="M6 38c4-3 8-3 12 0s8 3 12 0 8-3 12 0" stroke="var(--lake-blue)" />
    </Svg>
  );
}
function Waterlogging(p: VectorProps) {
  return (
    <Svg viewBox="0 0 48 48" {...p}>
      <path d="M10 18c0-6 5-10 11-10 4 0 7 2 9 5 5 0 8 3 8 7H10Z" fill="#fff" />
      <path d="M16 24l-2 5M24 24l-2 5M32 24l-2 5" stroke="var(--lake-blue)" />
      <path d="M4 36c4-3 8-3 12 0s8 3 12 0 8-3 12 0 4 2 4 2" stroke="var(--lake-blue)" />
      <path d="M4 42c4-3 8-3 12 0s8 3 12 0 8-3 12 0" stroke="var(--lake-blue)" opacity=".6" />
    </Svg>
  );
}
function Roads(p: VectorProps) {
  return (
    <Svg viewBox="0 0 48 48" {...p}>
      <path d="M16 6 8 42M32 6l8 36" />
      <path d="M24 8v6M24 20v6M24 32v6" stroke={YELLOW} strokeWidth={3} />
      <ellipse cx="30" cy="30" rx="5" ry="2.5" fill="#111" />
    </Svg>
  );
}
function Garbage(p: VectorProps) {
  return (
    <Svg viewBox="0 0 48 48" {...p}>
      <path d="M10 14h28M20 14v-4h8v4" />
      <path d="M12 14l3 28h18l3-28" fill={RED} />
      <path d="M20 20v16M28 20v16" stroke="#fff" />
    </Svg>
  );
}
function Electricity(p: VectorProps) {
  return (
    <Svg viewBox="0 0 48 48" {...p}>
      <path d="M26 4 12 26h11l-3 18 16-24H25Z" fill={YELLOW} />
    </Svg>
  );
}
function Ration(p: VectorProps) {
  return (
    <Svg viewBox="0 0 48 48" {...p}>
      <path d="M14 14c0-4 4-6 10-6s10 2 10 6l3 26c0 2-2 3-4 3H15c-2 0-4-1-4-3Z" fill="#fff" />
      <path d="M17 12c4 2 10 2 14 0" />
      <path d="M18 26h12M18 32h8" stroke={RED} />
    </Svg>
  );
}
function Welfare(p: VectorProps) {
  return (
    <Svg viewBox="0 0 48 48" {...p}>
      <path d="M12 6h18l8 8v28H12Z" fill="#fff" />
      <path d="M30 6v8h8" />
      <path d="M18 22h14M18 28h14M18 34h8" />
      <circle cx="34" cy="36" r="5" fill={RED} />
    </Svg>
  );
}
function Education(p: VectorProps) {
  return (
    <Svg viewBox="0 0 48 48" {...p}>
      <path d="M4 18 24 8l20 10-20 10Z" fill={MAROON} />
      <path d="M12 22v10c4 4 20 4 24 0V22" />
      <path d="M44 18v12" />
    </Svg>
  );
}
function Health(p: VectorProps) {
  return (
    <Svg viewBox="0 0 48 48" {...p}>
      <rect x="8" y="8" width="32" height="32" rx="8" fill="#fff" />
      <path d="M20 14h8v6h6v8h-6v6h-8v-6h-6v-8h6Z" fill={RED} />
    </Svg>
  );
}
function Safety(p: VectorProps) {
  return (
    <Svg viewBox="0 0 48 48" {...p}>
      <path d="M24 4 8 10v12c0 10 7 18 16 22 9-4 16-12 16-22V10Z" fill="#fff" />
      <path d="m17 24 5 5 9-10" stroke={RED} strokeWidth={2.5} />
    </Svg>
  );
}
function Other(p: VectorProps) {
  return (
    <Svg viewBox="0 0 48 48" {...p}>
      <circle cx="24" cy="24" r="18" fill="#fff" />
      <circle cx="15" cy="24" r="2.5" fill="#111" stroke="none" />
      <circle cx="24" cy="24" r="2.5" fill="#111" stroke="none" />
      <circle cx="33" cy="24" r="2.5" fill="#111" stroke="none" />
    </Svg>
  );
}

export const categoryIcons: Record<string, ComponentType<VectorProps>> = {
  water: WaterPot,
  drainage: Drainage,
  waterlogging: Waterlogging,
  roads: Roads,
  streetlights: Streetlight,
  garbage: Garbage,
  electricity: Electricity,
  ration: Ration,
  welfare: Welfare,
  education: Education,
  health: Health,
  safety: Safety,
  other: Other,
};

export function CategoryIcon({ slug, ...p }: VectorProps & { slug: string }) {
  const Icon = categoryIcons[slug] ?? Other;
  return <Icon {...p} />;
}

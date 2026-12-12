import { Svg, RED, YELLOW, type VectorProps } from "./base";

/** Plastic water pot (kudam): drinking water. */
export function WaterPot(props: VectorProps) {
  return (
    <Svg viewBox="0 0 48 48" {...props}>
      <path d="M18 6h12M19 6c0 3-1 5-3 6" />
      <path d="M29 6c0 3 1 5 3 6" />
      <path d="M16 12c-6 3-9 9-9 16 0 9 7 15 17 15s17-6 17-15c0-7-3-13-9-16Z" fill={RED} />
      <path d="M10 26c8 3 20 3 28 0" stroke={YELLOW} strokeWidth={3} />
      <path d="M36 4c1 2 2 3 2 5a2 2 0 0 1-4 0c0-2 1-3 2-5Z" fill="var(--lake-blue)" />
    </Svg>
  );
}

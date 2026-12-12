import { Svg, RED, YELLOW, type VectorProps } from "./base";

/** Neighbourhood bus-stop shelter with bench. */
export function BusStopShelter(props: VectorProps) {
  return (
    <Svg viewBox="0 0 140 100" {...props}>
      <path d="M6 22c20-10 108-10 128 0l-4 8H10Z" fill={RED} />
      <path d="M10 30h120" stroke={YELLOW} strokeWidth={3} />
      <path d="M18 30v64M122 30v64" />
      <path d="M26 36h60v34H26Z" fill="#fff" opacity=".9" />
      <path d="M32 44h30M32 52h40M32 60h24" opacity=".5" />
      <path d="M40 78h64M44 78v14M100 78v14" strokeWidth={2.5} />
      <path d="M2 94h136" />
    </Svg>
  );
}

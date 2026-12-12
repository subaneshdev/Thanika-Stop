import { Svg, YELLOW, type VectorProps } from "./base";

/** Streetlight on a lane. */
export function Streetlight(props: VectorProps) {
  return (
    <Svg viewBox="0 0 48 64" {...props}>
      <path d="M14 62V12c0-4 3-6 7-6h12" strokeWidth={2.5} />
      <path d="M30 6h10l-2 6h-6Z" fill="#111" />
      <path d="M33 14l-4 12M37 14l4 12" stroke={YELLOW} />
      <path d="M8 62h12" />
    </Svg>
  );
}

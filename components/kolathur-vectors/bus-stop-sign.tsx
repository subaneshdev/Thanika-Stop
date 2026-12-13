import { Svg, RED, YELLOW, type VectorProps } from "./base";

/** The logo icon: a round red-and-yellow bus-stop sign with a tiny "K" (Kolathur Kural). */
export function BusStopSign(props: VectorProps) {
  return (
    <Svg viewBox="0 0 48 64" {...props}>
      <path d="M24 40v22M17 62h14" strokeWidth={2.5} />
      <circle cx="24" cy="21" r="19" fill={RED} />
      <circle cx="24" cy="21" r="13" fill={YELLOW} />
      <path d="M19 13v16M29.5 13 19.5 22.5M22.5 20l7 9" stroke={RED} strokeWidth={3.5} />
    </Svg>
  );
}

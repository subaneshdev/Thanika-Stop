import { Svg, RED, YELLOW, type VectorProps } from "./base";

/** The logo icon: a round red-and-yellow bus-stop sign with a tiny "T". */
export function BusStopSign(props: VectorProps) {
  return (
    <Svg viewBox="0 0 48 64" {...props}>
      <path d="M24 40v22M17 62h14" strokeWidth={2.5} />
      <circle cx="24" cy="21" r="19" fill={RED} />
      <circle cx="24" cy="21" r="13" fill={YELLOW} />
      <path d="M17.5 15h13M24 15v14" stroke={RED} strokeWidth={3.5} />
    </Svg>
  );
}

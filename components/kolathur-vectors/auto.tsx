import { Svg, YELLOW, type VectorProps } from "./base";

/** Chennai auto-rickshaw. */
export function Auto(props: VectorProps) {
  return (
    <Svg viewBox="0 0 72 52" {...props}>
      <path d="M10 38V22c0-9 8-16 20-16h12c8 0 14 6 16 14l4 18Z" fill={YELLOW} />
      <path d="M10 22h48" />
      <path d="M28 22v16M44 8v30" />
      <path d="M58 22h6l2 16h-4" fill="#111" />
      <path d="M6 38h58" />
      <circle cx="18" cy="42" r="5" fill="#111" />
      <circle cx="54" cy="42" r="5" fill="#111" />
    </Svg>
  );
}

import { Svg, MAROON, YELLOW, type VectorProps } from "./base";

/** Generic temple gopuram silhouette (not a specific temple). */
export function Gopuram(props: VectorProps) {
  return (
    <Svg viewBox="0 0 80 110" {...props}>
      <path d="M8 106h64" />
      <path d="M14 106V88h52v18" fill={MAROON} />
      <path d="M18 88l4-14h36l4 14Z" fill="#fff" />
      <path d="M23 74l4-14h26l4 14Z" fill={MAROON} />
      <path d="M28 60l3-13h18l3 13Z" fill="#fff" />
      <path d="M32 47l2-11h12l2 11Z" fill={MAROON} />
      <path d="M33 36c0-6 3-10 7-12 4 2 7 6 7 12Z" fill={YELLOW} />
      <path d="M40 24v-8M37 16h6" />
      <path d="M34 106v-9c0-3 3-6 6-6s6 3 6 6v9" fill="#111" />
      <path d="M26 81v-3M34 81v-3M46 81v-3M54 81v-3M33 67v-3M47 67v-3" />
    </Svg>
  );
}

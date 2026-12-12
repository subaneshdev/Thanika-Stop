import { Svg, type VectorProps } from "./base";

/** Retteri lake horizon line-art, used as a full-width section divider. */
export function LakeHorizon(props: VectorProps) {
  return (
    <Svg viewBox="0 0 400 40" preserveAspectRatio="none" {...props}>
      <path d="M0 22c30-3 52-8 80-6s50 10 82 8 60-12 96-10 54 8 82 6 40-4 60-4" />
      <path
        d="M20 30c16-2 30-2 46 0M120 32c20-2 40-2 60 0M240 30c18-2 34-2 50 0M330 33c14-1 28-1 40 0"
        opacity=".5"
      />
      <path d="M300 16c4-6 10-8 16-6M306 12l-2-6" opacity=".7" />
    </Svg>
  );
}

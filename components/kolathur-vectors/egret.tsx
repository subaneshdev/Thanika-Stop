import { cn } from "@/lib/utils";
import { Svg, YELLOW, type VectorProps } from "./base";

/** White egret in flight over Retteri lake. */
export function Egret({ animated, className, ...p }: VectorProps) {
  return (
    <Svg
      viewBox="0 0 96 56"
      className={cn(animated && "motion-safe:animate-glide", className)}
      {...p}
    >
      <path d="M10 24c10-14 26-20 40-12 4 2 7 6 9 10-9-3-18-1-25 4-7 4-15 4-24-2Z" fill="#fff" />
      <path d="M86 18c-8-12-20-16-30-8-3 2-5 6-6 10 7-3 14-2 20 2 5 3 10 2 16-4Z" fill="#fff" />
      <path d="M38 28c6 6 16 8 24 4" />
      <path d="M62 30c4-2 6-6 6-10 0-3 2-5 5-5" />
      <path d="M73 15l9-2-8 4" fill={YELLOW} />
      <path d="M40 31l-12 10M44 32l-10 12" />
    </Svg>
  );
}

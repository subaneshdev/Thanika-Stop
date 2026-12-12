import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export const INK = "#111111";
export const RED = "var(--tvk-red)";
export const YELLOW = "var(--tvk-yellow)";
export const MAROON = "var(--tvk-maroon)";

export type VectorProps = Omit<SVGProps<SVGSVGElement>, "title"> & {
  /** Accessible label. When omitted the drawing is decorative (aria-hidden). */
  title?: string;
  /** Turn on the drawing's gentle loop animation (always off under prefers-reduced-motion). */
  animated?: boolean;
};

/** Shared wrapper: 2px rounded ink strokes, hand-drawn look. */
export function Svg({
  title,
  animated: _animated,
  className,
  children,
  viewBox,
  ...rest
}: VectorProps & { viewBox: string }) {
  return (
    <svg
      viewBox={viewBox}
      fill="none"
      stroke={INK}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      focusable="false"
      className={cn("shrink-0 overflow-visible", className)}
      {...rest}
    >
      {title ? <title>{title}</title> : null}
      {children}
    </svg>
  );
}

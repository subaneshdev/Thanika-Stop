import type { ComponentType } from "react";
import { BusStopShelter, type VectorProps } from "@/components/kolathur-vectors";
import { cn } from "@/lib/utils";

/** Shown until a real (or approved generated) photo exists for a slot. */
export function PhotoPlaceholder({
  className,
  icon: Icon = BusStopShelter,
}: {
  className?: string;
  icon?: ComponentType<VectorProps>;
}) {
  return (
    <div
      className={cn(
        "paper-grain kolam-texture relative flex flex-col items-center justify-center gap-2 overflow-hidden bg-[#ece6da] text-center",
        className,
      )}
    >
      <Icon className="h-14 w-auto opacity-70" />
      <span className="text-sm font-semibold text-charcoal">படம் விரைவில் · Photo coming soon</span>
    </div>
  );
}

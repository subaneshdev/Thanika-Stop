import * as React from "react";
import { cn } from "@/lib/utils";

export function Label({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <label
      data-slot="label"
      className={cn("text-base leading-snug font-semibold text-ink", className)}
      {...props}
    />
  );
}

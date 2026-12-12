import * as React from "react";
import { cn } from "@/lib/utils";

export const fieldBase =
  "w-full rounded-input border-2 border-input bg-white px-4 text-base text-ink placeholder:text-[#6b655c] transition-colors outline-none focus-visible:border-ink focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-tvk-yellow aria-[invalid=true]:border-tvk-red disabled:cursor-not-allowed disabled:opacity-60";

export function Input({ className, type = "text", ...props }: React.ComponentProps<"input">) {
  return (
    <input type={type} data-slot="input" className={cn(fieldBase, "h-12", className)} {...props} />
  );
}

export function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(fieldBase, "min-h-32 py-3 leading-relaxed", className)}
      {...props}
    />
  );
}

export function NativeSelect({ className, children, ...props }: React.ComponentProps<"select">) {
  return (
    <select
      data-slot="select"
      className={cn(
        fieldBase,
        "bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2216%22 height=%2216%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%23111%22 stroke-width=%222.5%22 stroke-linecap=%22round%22><path d=%22m6 9 6 6 6-6%22/></svg>')] h-12 appearance-none bg-[position:right_14px_center] bg-no-repeat pr-10",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}

export function Checkbox({ className, ...props }: Omit<React.ComponentProps<"input">, "type">) {
  return (
    <input
      type="checkbox"
      className={cn(
        "mt-0.5 size-6 shrink-0 cursor-pointer rounded-md border-2 border-input accent-tvk-red",
        className,
      )}
      {...props}
    />
  );
}

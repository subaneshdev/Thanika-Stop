import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { cn } from "@/lib/utils";

// shadcn/ui Button, restyled to Kolathur Kural tokens (full styling in Phase 1).
const buttonVariants = cva(
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-base font-semibold whitespace-nowrap transition-transform disabled:pointer-events-none disabled:opacity-50 active:translate-y-0.5 [&_svg]:pointer-events-none [&_svg]:size-5 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-tvk-red-deep",
        secondary: "bg-secondary text-secondary-foreground hover:bg-tvk-yellow",
        outline: "border-2 border-tvk-maroon bg-transparent text-tvk-maroon hover:bg-yellow-soft",
        ghost: "text-ink hover:bg-sky-haze",
        link: "text-lake-blue underline-offset-4 hover:underline",
      },
      size: {
        default: "h-12",
        sm: "h-10 min-h-10 px-4 text-sm",
        lg: "h-14 px-8 text-lg",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { buttonVariants };

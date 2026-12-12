import * as React from "react";
import { cn } from "@/lib/utils";
import { Label } from "./label";

/**
 * Form field wrapper: label, short hint and plain-language error,
 * wired with aria-describedby / aria-invalid on the child control.
 */
export function Field({
  id,
  label,
  hint,
  error,
  optional,
  optionalLabel = "விருப்பத்தேர்வு · optional",
  className,
  children,
}: {
  id: string;
  label: React.ReactNode;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  optional?: boolean;
  optionalLabel?: string;
  className?: string;
  children: React.ReactElement<Record<string, unknown>>;
}) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;
  const control = React.cloneElement(children, {
    id,
    "aria-describedby": describedBy,
    "aria-invalid": error ? true : undefined,
  });
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Label htmlFor={id}>
        {label}
        {optional ? (
          <span className="ml-2 text-sm font-normal text-muted-foreground">({optionalLabel})</span>
        ) : null}
      </Label>
      {hint ? (
        <p id={hintId} className="text-sm text-muted-foreground">
          {hint}
        </p>
      ) : null}
      {control}
      {error ? (
        <p id={errorId} role="alert" className="text-sm font-semibold text-tvk-red-deep">
          {error}
        </p>
      ) : null}
    </div>
  );
}

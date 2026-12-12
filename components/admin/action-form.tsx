"use client";

import { useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import type { FormState } from "@/lib/admin/result";
import { cn } from "@/lib/utils";

type Action = (state: FormState, fd: FormData) => Promise<FormState>;

function Submit({
  label,
  variant,
}: {
  label: string;
  variant?: "default" | "outline" | "secondary";
}) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="sm" variant={variant} disabled={pending}>
      {pending ? "Saving…" : label}
    </Button>
  );
}

/** A plain form wired to a server action, with an inline success/error line. */
export function ActionForm({
  action,
  children,
  submitLabel = "Save",
  variant,
  className,
  resetOnSuccess,
}: {
  action: Action;
  children: React.ReactNode;
  submitLabel?: string;
  variant?: "default" | "outline" | "secondary";
  className?: string;
  resetOnSuccess?: boolean;
}) {
  const [state, formAction] = useActionState(action, null);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok && resetOnSuccess) ref.current?.reset();
  }, [state, resetOnSuccess]);
  return (
    <form ref={ref} action={formAction} className={cn("space-y-3", className)}>
      {children}
      <div className="flex flex-wrap items-center gap-3">
        <Submit label={submitLabel} variant={variant} />
        {state && (
          <p
            role={state.ok ? "status" : "alert"}
            className={cn("text-sm font-semibold", state.ok ? "text-leaf-green" : "text-tvk-red")}
          >
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}

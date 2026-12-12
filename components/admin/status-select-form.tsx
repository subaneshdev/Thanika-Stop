"use client";

import { useActionState } from "react";
import { setRequestStatusAction } from "@/lib/admin/cms-actions";

/** Small inline status changer for volunteer / appointment / data requests. */
export function StatusSelectForm({
  table,
  id,
  status,
  options,
}: {
  table: "volunteers" | "appointments" | "data_requests";
  id: string;
  status: string;
  options: string[];
}) {
  const [state, action, pending] = useActionState(setRequestStatusAction, null);
  return (
    <form action={action} className="flex items-center gap-2">
      <input type="hidden" name="table" value={table} />
      <input type="hidden" name="id" value={id} />
      <label className="sr-only" htmlFor={`st-${id}`}>
        Status
      </label>
      <select
        id={`st-${id}`}
        name="status"
        defaultValue={status}
        onChange={(e) => e.currentTarget.form?.requestSubmit()}
        disabled={pending}
        className="rounded-md border-2 border-input bg-white px-2 py-1 text-sm"
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {o.replace("_", " ")}
          </option>
        ))}
      </select>
      {state && !state.ok && <span className="text-xs text-tvk-red">{state.message}</span>}
      {state?.ok && <span className="text-xs text-leaf-green">✓</span>}
    </form>
  );
}

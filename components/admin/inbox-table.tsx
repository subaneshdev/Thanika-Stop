"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/input";
import { bulkAssignAction } from "@/lib/admin/grievance-actions";
import { cn } from "@/lib/utils";

export type InboxRow = {
  id: string;
  ticket_no: string;
  title: string;
  status: string;
  statusText: string;
  urgency: string;
  category: string;
  area: string;
  street: string;
  created: string;
  assignee: string | null;
  sla: { overdue: boolean; text: string } | null;
  demo: boolean;
};

export function InboxTable({
  rows,
  assignees,
  canAssign,
}: {
  rows: InboxRow[];
  assignees: { id: string; name: string }[];
  canAssign: boolean;
}) {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [assignee, setAssignee] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; message: string } | null>(null);
  const [pending, start] = useTransition();
  const all = rows.length > 0 && selected.size === rows.length;

  function toggle(id: string) {
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  }

  return (
    <div className="space-y-3">
      {canAssign && (
        <div className="flex flex-wrap items-center gap-2 rounded-card bg-white p-3 shadow-sm">
          <span className="text-sm font-semibold">{selected.size} selected</span>
          <label className="sr-only" htmlFor="bulk-assignee">
            Assign to
          </label>
          <NativeSelect
            id="bulk-assignee"
            value={assignee}
            onChange={(e) => setAssignee(e.target.value)}
            className="h-10 w-56 text-sm"
          >
            <option value="">Assign to…</option>
            {assignees.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </NativeSelect>
          <Button
            size="sm"
            disabled={!selected.size || !assignee || pending}
            onClick={() =>
              start(async () => {
                const r = await bulkAssignAction([...selected], assignee);
                setMsg(r);
                if (r?.ok) setSelected(new Set());
                router.refresh();
              })
            }
          >
            {pending ? "Assigning…" : "Assign selected"}
          </Button>
          {msg && (
            <span
              role="status"
              className={cn("text-sm font-semibold", msg.ok ? "text-leaf-green" : "text-tvk-red")}
            >
              {msg.message}
            </span>
          )}
        </div>
      )}

      <div className="overflow-x-auto rounded-card bg-white shadow-sm">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="border-b border-border bg-paper text-xs tracking-wide text-charcoal uppercase">
            <tr>
              {canAssign && (
                <th className="w-10 px-3 py-2">
                  <input
                    type="checkbox"
                    aria-label="Select all"
                    checked={all}
                    onChange={() => setSelected(all ? new Set() : new Set(rows.map((r) => r.id)))}
                    className="size-4 accent-tvk-red"
                  />
                </th>
              )}
              <th className="px-3 py-2">Ticket</th>
              <th className="px-3 py-2">Issue</th>
              <th className="px-3 py-2">Area</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2">SLA</th>
              <th className="px-3 py-2">Assigned</th>
              <th className="px-3 py-2">Received</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr
                key={r.id}
                className={cn(
                  "border-b border-border last:border-0 hover:bg-yellow-soft/40",
                  r.sla?.overdue && "bg-tvk-red/8",
                )}
              >
                {canAssign && (
                  <td className="px-3 py-2">
                    <input
                      type="checkbox"
                      aria-label={`Select ${r.ticket_no}`}
                      checked={selected.has(r.id)}
                      onChange={() => toggle(r.id)}
                      className="size-4 accent-tvk-red"
                    />
                  </td>
                )}
                <td className="px-3 py-2 font-mono text-xs whitespace-nowrap">
                  <Link
                    href={`/admin/grievances/${r.id}`}
                    className="font-semibold text-lake-blue underline"
                  >
                    {r.ticket_no}
                  </Link>
                  {r.demo && (
                    <span className="ml-1 rounded bg-silver/40 px-1 text-[10px]">demo</span>
                  )}
                </td>
                <td className="max-w-[280px] px-3 py-2">
                  <p className="truncate font-semibold">{r.title}</p>
                  <p className="text-xs text-charcoal">
                    {r.category}
                    {r.urgency !== "normal" && (
                      <span className="ml-2 rounded bg-tvk-red px-1.5 py-0.5 text-[10px] font-bold text-white uppercase">
                        {r.urgency}
                      </span>
                    )}
                  </p>
                </td>
                <td className="px-3 py-2">
                  <p>{r.area}</p>
                  <p className="max-w-[160px] truncate text-xs text-charcoal">{r.street}</p>
                </td>
                <td className="px-3 py-2 whitespace-nowrap">{r.statusText}</td>
                <td className="px-3 py-2 whitespace-nowrap">
                  {r.sla ? (
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-xs font-bold",
                        r.sla.overdue ? "bg-tvk-red text-white" : "bg-sky-haze text-ink",
                      )}
                    >
                      {r.sla.text}
                    </span>
                  ) : (
                    <span className="text-xs text-charcoal">–</span>
                  )}
                </td>
                <td className="px-3 py-2 whitespace-nowrap">
                  {r.assignee ?? <span className="text-charcoal">–</span>}
                </td>
                <td className="px-3 py-2 text-xs whitespace-nowrap text-charcoal">{r.created}</td>
              </tr>
            ))}
            {!rows.length && (
              <tr>
                <td colSpan={8} className="px-3 py-10 text-center text-charcoal">
                  No grievances match these filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

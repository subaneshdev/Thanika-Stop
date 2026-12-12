const OPEN = new Set(["received", "assigned", "in_progress"]);

export const dateTime = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  dateStyle: "medium",
  timeStyle: "short",
});
export const dateOnly = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  dateStyle: "medium",
});

export function isOverdue(status: string, dueAt: string | null, now = Date.now()) {
  return OPEN.has(status) && !!dueAt && new Date(dueAt).getTime() < now;
}

/** "Overdue 2d 3h" / "Due in 5h" / null for closed tickets. */
export function slaLabel(status: string, dueAt: string | null, now = Date.now()) {
  if (!OPEN.has(status) || !dueAt) return null;
  const diff = new Date(dueAt).getTime() - now;
  const abs = Math.abs(diff);
  const d = Math.floor(abs / 86_400_000);
  const h = Math.floor((abs % 86_400_000) / 3_600_000);
  const span = d ? `${d}d ${h}h` : h ? `${h}h` : `${Math.max(1, Math.floor(abs / 60_000))}m`;
  return diff < 0
    ? { overdue: true, text: `Overdue ${span}` }
    : { overdue: false, text: `Due in ${span}` };
}

export const statusText: Record<string, string> = {
  received: "Received",
  assigned: "Assigned",
  in_progress: "In progress",
  resolved: "Resolved",
  closed: "Closed",
  rejected: "Rejected",
};

export function maskPhoneDigits(last4?: string | null) {
  return last4 ? `+91 ••••• •${last4}` : "+91 ••••• •••••";
}

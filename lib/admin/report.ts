import "server-only";
import type { StaffContext } from "./auth";

export type ReportRange = { from: string; to: string };

export function parseRange(sp: { from?: string; to?: string }): ReportRange {
  const ok = (s?: string) => !!s && /^\d{4}-\d{2}-\d{2}$/.test(s);
  const today = new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10);
  const monthAgo = new Date(Date.now() + 5.5 * 3600_000 - 30 * 86400_000)
    .toISOString()
    .slice(0, 10);
  return { from: ok(sp.from) ? sp.from! : monthAgo, to: ok(sp.to) ? sp.to! : today };
}

export type ReportRow = {
  ticket_no: string;
  created_at: string;
  status: string;
  urgency: string;
  street: string;
  due_at: string | null;
  resolved_at: string | null;
  rating: number | null;
  category: string;
  area: string;
};

/** Tickets in range the caller may see (RLS). No citizen names or phone numbers in reports. */
export async function loadReport(ctx: StaffContext, r: ReportRange): Promise<ReportRow[]> {
  const rows: ReportRow[] = [];
  for (let page = 0; page < 50; page++) {
    const { data, error } = await ctx.supabase
      .from("grievances")
      .select(
        "ticket_no, created_at, status, urgency, street, due_at, resolved_at, rating, categories(name_en), areas(name_en)",
      )
      .gte("created_at", `${r.from}T00:00:00+05:30`)
      .lte("created_at", `${r.to}T23:59:59+05:30`)
      .is("duplicate_of", null)
      .order("created_at")
      .range(page * 1000, page * 1000 + 999);
    if (error) throw error;
    for (const g of data ?? [])
      rows.push({
        ticket_no: g.ticket_no,
        created_at: g.created_at,
        status: g.status,
        urgency: g.urgency,
        street: g.street,
        due_at: g.due_at,
        resolved_at: g.resolved_at,
        rating: g.rating,
        category: g.categories?.name_en ?? "",
        area: g.areas?.name_en ?? "",
      });
    if (!data || data.length < 1000) break;
  }
  return rows;
}

export function summarise(rows: ReportRow[]) {
  const now = Date.now();
  const open = new Set(["received", "assigned", "in_progress"]);
  const resolved = rows.filter((r) => r.resolved_at);
  const days = resolved
    .map((r) => (new Date(r.resolved_at!).getTime() - new Date(r.created_at).getTime()) / 86400_000)
    .sort((a, b) => a - b);
  const rated = rows.filter((r) => r.rating != null);
  const count = (key: keyof ReportRow) =>
    Object.entries(
      rows.reduce<Record<string, number>>(
        (m, r) => ((m[String(r[key])] = (m[String(r[key])] ?? 0) + 1), m),
        {},
      ),
    ).sort((a, b) => b[1] - a[1]);
  return {
    total: rows.length,
    resolved: resolved.length,
    overdue: rows.filter(
      (r) => open.has(r.status) && r.due_at && new Date(r.due_at).getTime() < now,
    ).length,
    medianDays: days.length ? Math.round(days[Math.floor(days.length / 2)]! * 10) / 10 : null,
    avgRating: rated.length
      ? Math.round((rated.reduce((s, r) => s + r.rating!, 0) / rated.length) * 10) / 10
      : null,
    byStatus: count("status"),
    byCategory: count("category"),
    byArea: count("area"),
  };
}

/** CSV cell, with spreadsheet formula injection neutralised. */
export function csvCell(v: unknown) {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

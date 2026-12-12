import Link from "next/link";
import { InboxTable, type InboxRow } from "@/components/admin/inbox-table";
import { SummaryCards, type WeeklySummary } from "@/components/admin/summary-cards";
import { Button } from "@/components/ui/button";
import { Input, NativeSelect } from "@/components/ui/input";
import { requireStaff } from "@/lib/admin/auth";
import { dateTime, slaLabel, statusText } from "@/lib/admin/format";
import { GRIEVANCE_STATUSES } from "@/lib/categories";

export const metadata = { title: "Inbox" };

const PAGE = 50;
type SP = {
  status?: string;
  category?: string;
  area?: string;
  urgency?: string;
  from?: string;
  to?: string;
  overdue?: string;
  q?: string;
  mine?: string;
  page?: string;
  error?: string;
};

const isDate = (s?: string) => !!s && /^\d{4}-\d{2}-\d{2}$/.test(s);

export default async function InboxPage({ searchParams }: { searchParams: Promise<SP> }) {
  const me = await requireStaff();
  const sp = await searchParams;
  const { supabase } = me;
  const page = Math.max(1, Number(sp.page) || 1);

  const [{ data: categories }, { data: areas }, { data: staff }, { data: summary }] =
    await Promise.all([
      supabase.from("categories").select("id, name_en").order("sort"),
      supabase.from("areas").select("id, name_en").order("sort"),
      supabase.from("staff").select("user_id, display_name, role, active").eq("active", true),
      supabase.rpc("staff_weekly_summary"),
    ]);

  let query = supabase
    .from("grievances")
    .select(
      "id, ticket_no, title, status, urgency, street, created_at, due_at, assigned_to, demo, categories(name_en), areas(name_en)",
      { count: "exact" },
    );

  if (sp.status && (GRIEVANCE_STATUSES as readonly string[]).includes(sp.status))
    query = query.eq("status", sp.status as (typeof GRIEVANCE_STATUSES)[number]);
  else if (sp.status === "open")
    query = query.in("status", ["received", "assigned", "in_progress"]);
  if (Number(sp.category)) query = query.eq("category_id", Number(sp.category));
  if (Number(sp.area)) query = query.eq("area_id", Number(sp.area));
  if (sp.urgency === "normal" || sp.urgency === "high" || sp.urgency === "emergency")
    query = query.eq("urgency", sp.urgency);
  if (isDate(sp.from)) query = query.gte("created_at", `${sp.from}T00:00:00+05:30`);
  if (isDate(sp.to)) query = query.lte("created_at", `${sp.to}T23:59:59+05:30`);
  if (sp.overdue === "1")
    query = query
      .in("status", ["received", "assigned", "in_progress"])
      .lt("due_at", new Date().toISOString());
  if (sp.mine === "1") query = query.eq("assigned_to", me.userId);

  const q = (sp.q ?? "").trim();
  if (q) {
    const digits = q.replace(/\D/g, "");
    if (/^(\+?91)?\s*\d[\d\s-]{8,}$/.test(q) && (digits.length === 10 || digits.length === 12)) {
      const { data: ids } = await supabase.rpc("staff_find_by_phone", { p_phone: digits });
      query = query.in(
        "id",
        (ids as string[] | null)?.length
          ? (ids as string[])
          : ["00000000-0000-0000-0000-000000000000"],
      );
    } else if (/^klt-/i.test(q) || /^\d{4}-\d{1,6}$/.test(q)) {
      query = query.ilike("ticket_no", `%${q.replace(/[%_]/g, "")}%`);
    } else {
      query = query.ilike("title", `%${q.replace(/[%_]/g, "")}%`);
    }
  }

  const { data, count, error } = await query
    .order("created_at", { ascending: false })
    .range((page - 1) * PAGE, page * PAGE - 1);

  const names = new Map((staff ?? []).map((s) => [s.user_id, s.display_name]));
  const now = Date.now();
  const rows: InboxRow[] = (data ?? []).map((g) => ({
    id: g.id,
    ticket_no: g.ticket_no,
    title: g.title,
    status: g.status,
    statusText: statusText[g.status] ?? g.status,
    urgency: g.urgency,
    category: g.categories?.name_en ?? "",
    area: g.areas?.name_en ?? "",
    street: g.street,
    created: dateTime.format(new Date(g.created_at)),
    assignee: g.assigned_to ? (names.get(g.assigned_to) ?? "Staff") : null,
    sla: slaLabel(g.status, g.due_at, now),
    demo: g.demo,
  }));
  const pages = Math.max(1, Math.ceil((count ?? 0) / PAGE));
  const canAssign = me.role !== "volunteer";
  const keep = (p: number) => {
    const u = new URLSearchParams(
      Object.entries(sp).filter(([k, v]) => v && k !== "page" && k !== "error") as [
        string,
        string,
      ][],
    );
    u.set("page", String(p));
    return `/admin?${u}`;
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-2xl font-bold text-tvk-maroon">Inbox</h1>
        <p className="text-sm text-charcoal">
          {me.role === "volunteer"
            ? "Tickets assigned to you."
            : me.role === "coordinator"
              ? "Tickets in your areas."
              : "All tickets."}
        </p>
      </div>
      {sp.error === "forbidden" && (
        <p role="alert" className="rounded-lg bg-tvk-red/10 p-3 text-sm font-semibold text-tvk-red">
          Your role can&apos;t open that page.
        </p>
      )}

      <SummaryCards s={summary as WeeklySummary | null} />

      <form
        method="get"
        className="grid gap-2 rounded-card bg-white p-3 shadow-sm sm:grid-cols-2 lg:grid-cols-4"
      >
        <label className="sr-only" htmlFor="q">
          Search
        </label>
        <Input
          id="q"
          name="q"
          defaultValue={sp.q}
          placeholder="Ticket, mobile or title"
          className="h-10 text-sm lg:col-span-2"
        />
        <Sel
          name="status"
          value={sp.status}
          label="Status"
          options={[
            ["open", "Open (all)"],
            ...GRIEVANCE_STATUSES.map((s) => [s, statusText[s]!] as [string, string]),
          ]}
        />
        <Sel
          name="category"
          value={sp.category}
          label="Category"
          options={(categories ?? []).map((c) => [String(c.id), c.name_en])}
        />
        <Sel
          name="area"
          value={sp.area}
          label="Area"
          options={(areas ?? []).map((a) => [String(a.id), a.name_en])}
        />
        <Sel
          name="urgency"
          value={sp.urgency}
          label="Urgency"
          options={[
            ["normal", "Normal"],
            ["high", "High"],
            ["emergency", "Emergency"],
          ]}
        />
        <div className="flex gap-2 lg:col-span-2">
          <label className="sr-only" htmlFor="from">
            From
          </label>
          <Input
            id="from"
            type="date"
            name="from"
            defaultValue={sp.from}
            className="h-10 text-sm"
          />
          <label className="sr-only" htmlFor="to">
            To
          </label>
          <Input id="to" type="date" name="to" defaultValue={sp.to} className="h-10 text-sm" />
        </div>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input
            type="checkbox"
            name="overdue"
            value="1"
            defaultChecked={sp.overdue === "1"}
            className="size-4 accent-tvk-red"
          />
          Overdue only
        </label>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input
            type="checkbox"
            name="mine"
            value="1"
            defaultChecked={sp.mine === "1"}
            className="size-4 accent-tvk-red"
          />
          Assigned to me
        </label>
        <div className="flex gap-2 lg:col-span-2">
          <Button type="submit" size="sm">
            Filter
          </Button>
          <Button asChild size="sm" variant="ghost">
            <Link href="/admin">Clear</Link>
          </Button>
        </div>
      </form>

      {error && (
        <p role="alert" className="text-sm text-tvk-red">
          Could not load tickets.
        </p>
      )}

      <InboxTable
        rows={rows}
        canAssign={canAssign}
        assignees={(staff ?? []).map((s) => ({
          id: s.user_id,
          name: `${s.display_name} (${s.role.replace("_", " ")})`,
        }))}
      />

      <nav aria-label="Pages" className="flex items-center justify-between text-sm">
        <span className="text-charcoal">
          {count ?? 0} ticket{count === 1 ? "" : "s"} · page {page} of {pages}
        </span>
        <span className="flex gap-2">
          {page > 1 && (
            <Link className="underline" href={keep(page - 1)}>
              Previous
            </Link>
          )}
          {page < pages && (
            <Link className="underline" href={keep(page + 1)}>
              Next
            </Link>
          )}
        </span>
      </nav>
    </div>
  );
}

function Sel({
  name,
  value,
  label,
  options,
}: {
  name: string;
  value?: string;
  label: string;
  options: [string, string][];
}) {
  return (
    <>
      <label className="sr-only" htmlFor={`f-${name}`}>
        {label}
      </label>
      <NativeSelect
        id={`f-${name}`}
        name={name}
        defaultValue={value ?? ""}
        className="h-10 text-sm"
      >
        <option value="">{label}: all</option>
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </NativeSelect>
    </>
  );
}

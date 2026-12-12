import Link from "next/link";
import { PageTitle, Panel } from "@/components/admin/fields";
import { requireStaff } from "@/lib/admin/auth";
import { dateTime } from "@/lib/admin/format";

export const metadata = { title: "Audit log" };
const PAGE = 100;

function diff(before: unknown, after: unknown) {
  const b = (before ?? {}) as Record<string, unknown>;
  const a = (after ?? {}) as Record<string, unknown>;
  const keys = [...new Set([...Object.keys(b), ...Object.keys(a)])].filter(
    (k) => JSON.stringify(b[k]) !== JSON.stringify(a[k]) && k !== "updated_at",
  );
  return keys.map((k) => ({ k, b: b[k], a: a[k] }));
}
const show = (v: unknown) => (v === undefined ? "–" : JSON.stringify(v));

export default async function AuditPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; entity?: string }>;
}) {
  const { supabase } = await requireStaff(["super_admin"]);
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  let q = supabase
    .from("audit_log")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false });
  if (sp.entity && /^[a-z_]{2,40}$/.test(sp.entity)) q = q.eq("entity", sp.entity);
  const [{ data, count }, { data: staff }] = await Promise.all([
    q.range((page - 1) * PAGE, page * PAGE - 1),
    supabase.from("staff").select("user_id, display_name"),
  ]);
  const who = new Map((staff ?? []).map((s) => [s.user_id, s.display_name]));
  const entities = [
    "grievance",
    "grievances",
    "staff",
    "site_settings",
    "site_content",
    "civic_contacts",
    "areas",
    "categories",
    "activities",
    "volunteers",
    "appointments",
    "data_requests",
  ];
  return (
    <div className="space-y-4">
      <PageTitle
        title="Audit log"
        intro="Every staff action: who, what, when, and what changed. Read-only."
      />
      <nav className="flex flex-wrap gap-2 text-sm">
        <Link
          className={`rounded-full px-3 py-1 ${!sp.entity ? "bg-ink text-white" : "bg-white"}`}
          href="/admin/audit"
        >
          All
        </Link>
        {entities.map((e) => (
          <Link
            key={e}
            className={`rounded-full px-3 py-1 ${sp.entity === e ? "bg-ink text-white" : "bg-white"}`}
            href={`/admin/audit?entity=${e}`}
          >
            {e}
          </Link>
        ))}
      </nav>
      <Panel className="overflow-x-auto p-0">
        <table className="w-full min-w-[800px] text-sm">
          <thead className="border-b border-border text-left text-xs tracking-wide text-charcoal uppercase">
            <tr>
              <th className="px-3 py-2">When</th>
              <th className="px-3 py-2">Who</th>
              <th className="px-3 py-2">Action</th>
              <th className="px-3 py-2">What</th>
              <th className="px-3 py-2">Changes</th>
            </tr>
          </thead>
          <tbody>
            {(data ?? []).map((r) => {
              const changes = diff(r.before, r.after);
              return (
                <tr key={r.id} className="border-b border-border align-top last:border-0">
                  <td className="px-3 py-2 whitespace-nowrap">
                    {dateTime.format(new Date(r.created_at))}
                  </td>
                  <td className="px-3 py-2">
                    {r.actor ? (who.get(r.actor) ?? "Citizen / system") : "System"}
                  </td>
                  <td className="px-3 py-2 font-semibold">{r.action}</td>
                  <td className="px-3 py-2">
                    {r.entity}
                    {r.entity_id && (r.entity === "grievance" || r.entity === "grievances") ? (
                      <Link
                        className="ml-1 font-mono text-xs underline"
                        href={`/admin/grievances/${r.entity_id}`}
                      >
                        open
                      </Link>
                    ) : r.entity_id ? (
                      <span className="ml-1 font-mono text-xs text-charcoal">
                        {r.entity_id.slice(0, 12)}
                      </span>
                    ) : null}
                  </td>
                  <td className="px-3 py-2">
                    {changes.length ? (
                      <details>
                        <summary className="cursor-pointer text-xs underline">
                          {changes.length} field{changes.length === 1 ? "" : "s"}
                        </summary>
                        <ul className="mt-1 space-y-0.5 font-mono text-xs break-all">
                          {changes.slice(0, 20).map((c) => (
                            <li key={c.k}>
                              <b>{c.k}</b>: {show(c.b)} → {show(c.a)}
                            </li>
                          ))}
                        </ul>
                      </details>
                    ) : (
                      <span className="text-xs text-charcoal">–</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Panel>
      <nav className="flex justify-between text-sm">
        <span className="text-charcoal">{count ?? 0} entries</span>
        <span className="flex gap-3">
          {page > 1 && (
            <Link
              className="underline"
              href={`/admin/audit?page=${page - 1}${sp.entity ? `&entity=${sp.entity}` : ""}`}
            >
              Newer
            </Link>
          )}
          {page * PAGE < (count ?? 0) && (
            <Link
              className="underline"
              href={`/admin/audit?page=${page + 1}${sp.entity ? `&entity=${sp.entity}` : ""}`}
            >
              Older
            </Link>
          )}
        </span>
      </nav>
    </div>
  );
}

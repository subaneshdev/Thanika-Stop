// Daily 09:00 IST: finds overdue open tickets, adds an internal note to each, and sends every
// responsible coordinator / assignee one WhatsApp summary.
// Template params: {{1}} number overdue, {{2}} oldest ticket list, {{3}} admin inbox link.
import { admin, authorised, env, json, siteUrl } from "../_shared/env.ts";
import { overdueDays, waNumber } from "../_shared/logic.ts";
import { sendTemplate } from "../_shared/whatsapp.ts";

Deno.serve(async (req) => {
  if (!authorised(req)) return json({ error: "unauthorised" }, 401);
  const db = admin();
  const now = new Date().toISOString();
  const { data: overdue, error } = await db
    .from("grievances")
    .select("id, ticket_no, area_id, assigned_to, due_at")
    .in("status", ["received", "assigned", "in_progress"])
    .is("duplicate_of", null)
    .eq("demo", false)
    .lt("due_at", now)
    .order("due_at")
    .limit(1000);
  if (error) return json({ error: error.message }, 500);
  if (!overdue?.length) return json({ overdue: 0 });

  await db.from("grievance_updates").insert(
    overdue.map((g) => ({
      grievance_id: g.id,
      status: null,
      note_ta: `SLA நினைவூட்டல்: ${overdueDays(g.due_at!)} நாள் தாமதம்.`,
      note_en: `SLA reminder: overdue by ${overdueDays(g.due_at!)} day(s).`,
      is_public: false,
      created_by: null,
    })),
  );

  const { data: staff } = await db
    .from("staff")
    .select("user_id, role, phone, area_ids")
    .eq("active", true);
  const perStaff = new Map<string, { phone: string | null; tickets: string[] }>();
  for (const g of overdue) {
    for (const s of staff ?? []) {
      const responsible =
        s.user_id === g.assigned_to ||
        (s.role === "coordinator" && (s.area_ids as number[]).includes(g.area_id));
      if (!responsible) continue;
      const entry = perStaff.get(s.user_id) ?? {
        phone: s.phone as string | null,
        tickets: [] as string[],
      };
      entry.tickets.push(g.ticket_no);
      perStaff.set(s.user_id, entry);
    }
  }
  const template = env("WA_TEMPLATE_STAFF_SLA") || "staff_sla_overdue";
  let sent = 0;
  for (const { phone, tickets } of perStaff.values()) {
    const to = waNumber(phone);
    if (!to) continue;
    const r = await sendTemplate(to, template, "en", [
      String(tickets.length),
      tickets.slice(0, 5).join(", ") + (tickets.length > 5 ? "…" : ""),
      `${siteUrl().replace(/\/+$/, "")}/admin?overdue=1`,
    ]);
    if (r.sent) sent++;
  }
  return json({ overdue: overdue.length, staff_notified: sent });
});

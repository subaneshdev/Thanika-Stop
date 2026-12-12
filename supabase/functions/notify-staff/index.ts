// Pings the coordinators of the ticket's area (and super admins for emergencies) on WhatsApp.
// Template params: {{1}} ticket no, {{2}} category, {{3}} area, {{4}} urgency, {{5}} admin link.
import { admin, authorised, env, json, siteUrl } from "../_shared/env.ts";
import { waNumber } from "../_shared/logic.ts";
import { sendTemplate } from "../_shared/whatsapp.ts";

Deno.serve(async (req) => {
  if (!authorised(req)) return json({ error: "unauthorised" }, 401);
  const { grievance_id } = await req.json().catch(() => ({}));
  if (typeof grievance_id !== "string") return json({ error: "bad_request" }, 400);

  const db = admin();
  const { data: g } = await db
    .from("grievances")
    .select("id, ticket_no, area_id, urgency, demo, categories(name_en), areas(name_en)")
    .eq("id", grievance_id)
    .maybeSingle();
  if (!g || g.demo) return json({ skipped: "not_applicable" });

  const { data: staff } = await db.from("staff").select("role, phone, area_ids").eq("active", true);
  const targets = (staff ?? []).filter(
    (s) =>
      (s.role === "coordinator" && (s.area_ids as number[]).includes(g.area_id)) ||
      (s.role === "super_admin" && g.urgency === "emergency"),
  );
  const template = env("WA_TEMPLATE_STAFF_NEW") || "staff_new_grievance";
  const link = `${siteUrl().replace(/\/+$/, "")}/admin/grievances/${g.id}`;
  const results = [];
  for (const s of targets) {
    const to = waNumber(s.phone);
    if (!to) continue;
    results.push(
      await sendTemplate(to, template, "en", [
        g.ticket_no,
        (g.categories as unknown as { name_en: string } | null)?.name_en ?? "",
        (g.areas as unknown as { name_en: string } | null)?.name_en ?? "",
        g.urgency,
        link,
      ]),
    );
  }
  return json({ notified: results.filter((r) => r.sent).length, attempted: results.length });
});

// Citizen update on WhatsApp when a PUBLIC timeline entry is added (status change, assignment,
// duplicate, reopen). Template params: {{1}} ticket no, {{2}} status, {{3}} short note, {{4}} track link.
import { admin, authorised, env, json, siteUrl } from "../_shared/env.ts";
import { statusLabel, trackUrl, waNumber, type Lang } from "../_shared/logic.ts";
import { sendTemplate } from "../_shared/whatsapp.ts";

Deno.serve(async (req) => {
  if (!authorised(req)) return json({ error: "unauthorised" }, 401);
  const { update_id } = await req.json().catch(() => ({}));
  if (!Number.isInteger(update_id)) return json({ error: "bad_request" }, 400);

  const db = admin();
  const { data: u } = await db
    .from("grievance_updates")
    .select(
      "status, note_ta, note_en, is_public, grievances(ticket_no, citizen_phone, lang, status, demo, anonymised_at)",
    )
    .eq("id", update_id)
    .maybeSingle();
  const g = u?.grievances as unknown as {
    ticket_no: string;
    citizen_phone: string | null;
    lang: Lang;
    status: string;
    demo: boolean;
    anonymised_at: string | null;
  } | null;
  if (!u?.is_public || !g || g.demo || g.anonymised_at) return json({ skipped: "not_applicable" });

  const to = waNumber(g.citizen_phone);
  if (!to) return json({ skipped: "no_number" });

  // Only residents who opted in (subscribers) or who submitted a ticket are messaged; opt-outs win.
  const { data: sub } = await db
    .from("subscribers")
    .select("unsubscribed_at")
    .eq("phone", g.citizen_phone!)
    .maybeSingle();
  if (sub?.unsubscribed_at) return json({ skipped: "unsubscribed" });

  const lang: Lang = g.lang === "en" ? "en" : "ta";
  const note = ((lang === "en" ? u.note_en : null) ?? u.note_ta ?? "").slice(0, 300);
  const template =
    env(lang === "ta" ? "WA_TEMPLATE_STATUS_TA" : "WA_TEMPLATE_STATUS_EN") ||
    "grievance_status_update";
  const r = await sendTemplate(to, template, lang, [
    g.ticket_no,
    statusLabel(u.status ?? g.status, lang),
    note || "-",
    trackUrl(siteUrl(), lang, g.ticket_no),
  ]);
  return json(r);
});

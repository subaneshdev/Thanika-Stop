"use server";

import { headers } from "next/headers";
import { errorKey, type ActionResult } from "@/lib/actions/errors";
import { hasSupabase } from "@/lib/env";
import { normalizeIndianMobile } from "@/lib/phone";
import { createClient } from "@/lib/supabase/server";
import { verifyTurnstile } from "@/lib/turnstile";
import { submitPayloadSchema, type SubmitPayload } from "@/lib/validation/grievance";

export async function submitGrievance(
  payload: SubmitPayload,
): Promise<ActionResult<{ id: string; ticketNo: string; createdAt: string }>> {
  if (!hasSupabase()) return { ok: false, error: "generic" };
  const parsed = submitPayloadSchema.safeParse(payload);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "generic" };
  const p = parsed.data;

  const h = await headers();
  const ip = h.get("cf-connecting-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (!(await verifyTurnstile(p.turnstileToken, ip))) return { ok: false, error: "turnstile" };

  const phone = normalizeIndianMobile(p.mobile);
  if (!phone) return { ok: false, error: "mobile" };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "not_authenticated" };

  const { data, error } = await supabase.rpc("submit_grievance", {
    p_category_id: p.categoryId,
    p_area_id: p.areaId,
    p_street: p.street,
    p_landmark: p.landmark ?? "",
    // Nullable in SQL; generated types mark RPC args non-null.
    p_lat: (p.lat ?? null) as unknown as number,
    p_lng: (p.lng ?? null) as unknown as number,
    p_title: p.title,
    p_description: p.description,
    p_urgency: p.urgency,
    p_full_name: p.fullName,
    p_phone: phone,
    p_lang: p.lang,
    p_consent: p.consent,
  });
  if (error || !data?.[0]) return { ok: false, error: errorKey(error?.message) };
  const row = data[0];
  return { ok: true, id: row.id, ticketNo: row.ticket_no, createdAt: row.created_at };
}

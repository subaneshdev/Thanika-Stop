"use server";

import { headers } from "next/headers";
import { errorKey, type ActionResult } from "@/lib/actions/errors";
import { hasSupabase } from "@/lib/env";
import { normalizeIndianMobile } from "@/lib/phone";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { verifyTurnstile } from "@/lib/turnstile";
import { ratingSchema, reopenSchema, trackSchema } from "@/lib/validation/grievance";

export type TrackedGrievance = {
  id: string;
  ticket_no: string;
  status: "received" | "assigned" | "in_progress" | "resolved" | "closed" | "rejected";
  title: string;
  category: { slug: string; name_ta: string; name_en: string };
  area: { name_ta: string; name_en: string };
  created_at: string;
  due_at: string | null;
  resolved_at: string | null;
  rating: number | null;
  reopened_count: number;
  can_reopen: boolean;
  can_rate: boolean;
  timeline: {
    id: number;
    status: string | null;
    note_ta: string | null;
    note_en: string | null;
    staff_first_name: string | null;
    created_at: string;
  }[];
  resolution_photos: string[];
  photo_urls: string[];
};

async function ipFromHeaders() {
  const h = await headers();
  return h.get("cf-connecting-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim();
}

async function signPhotos(paths: string[]) {
  if (!paths.length || !process.env.SUPABASE_SERVICE_ROLE_KEY) return [];
  const admin = createAdminClient();
  const { data } = await admin.storage.from("grievance-media").createSignedUrls(paths, 60 * 60);
  return (data ?? []).map((d) => d.signedUrl).filter(Boolean) as string[];
}

export async function trackGrievance(input: {
  ticketNo: string;
  mobile: string;
  turnstileToken?: string;
  /** Skips Turnstile when re-fetching right after a rating/reopen in the same view. */
  refresh?: boolean;
}): Promise<ActionResult<{ grievance: TrackedGrievance }>> {
  if (!hasSupabase()) return { ok: false, error: "generic" };
  const parsed = trackSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "generic" };
  if (!input.refresh && !(await verifyTurnstile(input.turnstileToken, await ipFromHeaders())))
    return { ok: false, error: "turnstile" };
  const phone = normalizeIndianMobile(parsed.data.mobile);
  if (!phone) return { ok: false, error: "mobile" };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("track_grievance", {
    p_ticket: parsed.data.ticketNo,
    p_phone: phone,
  });
  if (error) return { ok: false, error: errorKey(error.message) };
  if (!data) return { ok: false, error: "notFound" };
  const g = data as unknown as Omit<TrackedGrievance, "photo_urls">;
  return { ok: true, grievance: { ...g, photo_urls: await signPhotos(g.resolution_photos) } };
}

export async function rateGrievance(input: {
  ticketNo: string;
  mobile: string;
  grievanceId: string;
  rating: number;
  feedback?: string;
}): Promise<ActionResult<object>> {
  const parsed = ratingSchema.safeParse(input);
  const phone = normalizeIndianMobile(input.mobile);
  if (!parsed.success || !phone) return { ok: false, error: "generic" };
  const supabase = await createClient();
  const { error } = await supabase.rpc("rate_grievance", {
    p_ticket: input.ticketNo,
    p_phone: phone,
    p_rating: parsed.data.rating,
    p_feedback: parsed.data.feedback ?? "",
  });
  return error ? { ok: false, error: errorKey(error.message) } : { ok: true };
}

export async function reopenGrievance(input: {
  ticketNo: string;
  mobile: string;
  grievanceId: string;
  reason: string;
}): Promise<ActionResult<object>> {
  const parsed = reopenSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "generic" };
  const phone = normalizeIndianMobile(input.mobile);
  if (!phone) return { ok: false, error: "mobile" };
  const supabase = await createClient();
  const { error } = await supabase.rpc("reopen_grievance", {
    p_ticket: input.ticketNo,
    p_phone: phone,
    p_reason: parsed.data.reason,
  });
  return error ? { ok: false, error: errorKey(error.message) } : { ok: true };
}

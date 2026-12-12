"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { errorKey, type ActionResult } from "@/lib/actions/errors";
import { hasSupabase } from "@/lib/env";
import { normalizeIndianMobile } from "@/lib/phone";
import { createClient } from "@/lib/supabase/server";
import { verifyTurnstile } from "@/lib/turnstile";

async function guard(token: string | undefined): Promise<string | null> {
  if (!hasSupabase()) return "generic";
  const h = await headers();
  const ip = h.get("cf-connecting-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim();
  return (await verifyTurnstile(token, ip)) ? null : "turnstile";
}

export async function subscribeUpdates(input: {
  mobile: string;
  lang: "ta" | "en";
  turnstileToken?: string;
}): Promise<ActionResult<object>> {
  const bad = await guard(input.turnstileToken);
  if (bad) return { ok: false, error: bad };
  const phone = normalizeIndianMobile(input.mobile);
  if (!phone) return { ok: false, error: "mobile" };
  const supabase = await createClient();
  const { error } = await supabase.rpc("subscribe_updates", { p_phone: phone, p_lang: input.lang });
  return error ? { ok: false, error: errorKey(error.message) } : { ok: true };
}

const SKILLS = ["field", "social", "legal", "medical", "teaching", "translation"] as const;
const volunteerSchema = z.object({
  fullName: z.string().trim().min(2, { error: "name" }).max(120, { error: "nameMax" }),
  mobile: z.string().trim(),
  areaId: z.number().int().positive().nullable(),
  skills: z.array(z.enum(SKILLS)).max(6),
  availability: z.string().trim().max(300).optional(),
  consent: z.literal(true, { error: "consent" }),
});

export async function submitVolunteer(
  input: z.input<typeof volunteerSchema> & { turnstileToken?: string },
): Promise<ActionResult<object>> {
  const parsed = volunteerSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "generic" };
  const bad = await guard(input.turnstileToken);
  if (bad) return { ok: false, error: bad };
  const phone = normalizeIndianMobile(parsed.data.mobile);
  if (!phone) return { ok: false, error: "mobile" };
  const supabase = await createClient();
  const { error } = await supabase.from("volunteers").insert({
    full_name: parsed.data.fullName,
    phone,
    area_id: parsed.data.areaId,
    skills: parsed.data.skills,
    availability: parsed.data.availability || null,
  });
  return error ? { ok: false, error: errorKey(error.message) } : { ok: true };
}

const appointmentSchema = z.object({
  fullName: z.string().trim().min(2, { error: "name" }).max(120, { error: "nameMax" }),
  mobile: z.string().trim(),
  purpose: z
    .string()
    .trim()
    .min(5, { error: "descriptionMin" })
    .max(1000, { error: "descriptionMax" }),
  preferredDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .or(z.literal("")),
});

export async function requestAppointment(
  input: z.input<typeof appointmentSchema> & { turnstileToken?: string },
): Promise<ActionResult<object>> {
  const parsed = appointmentSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "generic" };
  const bad = await guard(input.turnstileToken);
  if (bad) return { ok: false, error: bad };
  const phone = normalizeIndianMobile(parsed.data.mobile);
  if (!phone) return { ok: false, error: "mobile" };
  const supabase = await createClient();
  const { error } = await supabase.from("appointments").insert({
    full_name: parsed.data.fullName,
    phone,
    purpose: parsed.data.purpose,
    preferred_date: parsed.data.preferredDate || null,
  });
  return error ? { ok: false, error: errorKey(error.message) } : { ok: true };
}

const dataRequestSchema = z.object({
  mobile: z.string().trim(),
  requestType: z.enum(["access", "correction", "deletion"]),
  details: z.string().trim().max(2000).optional(),
});

export async function submitDataRequest(
  input: z.input<typeof dataRequestSchema> & { turnstileToken?: string },
): Promise<ActionResult<object>> {
  const parsed = dataRequestSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "generic" };
  const bad = await guard(input.turnstileToken);
  if (bad) return { ok: false, error: bad };
  const phone = normalizeIndianMobile(parsed.data.mobile);
  if (!phone) return { ok: false, error: "mobile" };
  const supabase = await createClient();
  const { error } = await supabase.from("data_requests").insert({
    phone,
    request_type: parsed.data.requestType,
    details: parsed.data.details || null,
  });
  return error ? { ok: false, error: errorKey(error.message) } : { ok: true };
}

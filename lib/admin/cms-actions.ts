"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";

// Postgres uuid shape (any version; demo rows use simple patterned ids).
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
import { createAdminClient } from "@/lib/supabase/admin";
import { staffAction } from "./auth";
import { failure, success, type FormState } from "./result";

const str = (max: number) => z.string().trim().max(max);
const opt = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .optional();
const bool = z.preprocess((v) => v === "on" || v === "true" || v === true, z.boolean());
const int = z.coerce.number().int();
const num = z.preprocess(
  (v) => (v === "" || v == null ? null : Number(v)),
  z.number().finite().nullable(),
);
const phone = z
  .string()
  .trim()
  .regex(/^\+?[0-9 -]{3,20}$/, "Enter a valid phone number (digits only).");

function publicSite() {
  // CMS changes show on the public site right away (pages are otherwise cached for 5 minutes).
  revalidatePath("/", "layout");
}

function parse<T extends z.ZodTypeAny>(schema: T, fd: FormData): z.infer<T> | FormState {
  const r = schema.safeParse(Object.fromEntries(fd));
  if (!r.success) {
    const i = r.error.issues[0];
    return { ok: false, message: `${i?.path.join(".") || "Form"}: ${i?.message}` };
  }
  return r.data;
}
const isState = (v: unknown): v is FormState =>
  !!v && typeof v === "object" && "ok" in v && "message" in v;

/* ---------------------------------------------------------------- site content */
export async function saveContentAction(_: FormState, fd: FormData): Promise<FormState> {
  try {
    const { supabase } = await staffAction(["super_admin"]);
    const d = parse(
      z.object({
        key: z.string().regex(/^[a-z0-9_]{2,60}$/),
        value_ta: str(4000).min(1),
        value_en: str(4000).min(1),
      }),
      fd,
    );
    if (isState(d)) return d;
    const { error } = await supabase.from("site_content").upsert({
      key: d.key,
      value_ta: d.value_ta,
      value_en: d.value_en,
      updated_at: new Date().toISOString(),
    });
    if (error) return failure(error);
    publicSite();
    return success();
  } catch (e) {
    return failure(e);
  }
}

/* ---------------------------------------------------------------- civic contacts */
const contactSchema = z.object({
  id: z.coerce
    .number()
    .int()
    .optional()
    .or(z.literal("").transform(() => undefined)),
  name_ta: str(120).min(2),
  name_en: str(120).min(2),
  phone,
  notes_ta: opt(300),
  notes_en: opt(300),
  sort: int.default(0),
  active: bool,
});
export async function saveContactAction(_: FormState, fd: FormData): Promise<FormState> {
  try {
    const { supabase } = await staffAction(["super_admin"]);
    const d = parse(contactSchema, fd);
    if (isState(d)) return d;
    const { id, ...row } = d;
    const { error } = id
      ? await supabase.from("civic_contacts").update(row).eq("id", id)
      : await supabase.from("civic_contacts").insert(row);
    if (error) return failure(error);
    publicSite();
    revalidatePath("/admin/contacts");
    return success(id ? "Saved." : "Contact added.");
  } catch (e) {
    return failure(e);
  }
}

/* ---------------------------------------------------------------- areas */
const areaSchema = z.object({
  id: z.coerce
    .number()
    .int()
    .optional()
    .or(z.literal("").transform(() => undefined)),
  name_ta: str(120).min(2),
  name_en: str(120).min(2),
  ward_no: opt(20),
  pincode: opt(6).refine((v) => v == null || /^\d{6}$/.test(v), "Pincode must be 6 digits"),
  lat: num.refine((v) => v == null || (v > 12.9 && v < 13.3), "Latitude looks outside Chennai"),
  lng: num.refine((v) => v == null || (v > 80.0 && v < 80.4), "Longitude looks outside Chennai"),
  sort: int.default(0),
  verified: bool,
  active: bool,
});
export async function saveAreaAction(_: FormState, fd: FormData): Promise<FormState> {
  try {
    const { supabase } = await staffAction(["super_admin"]);
    const d = parse(areaSchema, fd);
    if (isState(d)) return d;
    const { id, ...row } = d;
    const { error } = id
      ? await supabase.from("areas").update(row).eq("id", id)
      : await supabase.from("areas").insert(row);
    if (error) return failure(error);
    publicSite();
    revalidatePath("/admin/areas");
    return success(id ? "Saved." : "Area added.");
  } catch (e) {
    return failure(e);
  }
}

/* ---------------------------------------------------------------- categories */
const categorySchema = z.object({
  id: z.coerce
    .number()
    .int()
    .optional()
    .or(z.literal("").transform(() => undefined)),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]{2,40}$/, "Use lowercase letters, digits and dashes"),
  name_ta: str(120).min(2),
  name_en: str(120).min(2),
  icon: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]{2,40}$/),
  sla_hours: z.coerce
    .number()
    .int()
    .min(1)
    .max(24 * 60),
  sort: int.default(0),
  active: bool,
});
export async function saveCategoryAction(_: FormState, fd: FormData): Promise<FormState> {
  try {
    const { supabase } = await staffAction(["super_admin"]);
    const d = parse(categorySchema, fd);
    if (isState(d)) return d;
    const { id, ...row } = d;
    const { error } = id
      ? await supabase.from("categories").update(row).eq("id", id)
      : await supabase.from("categories").insert(row);
    if (error) return failure(error);
    publicSite();
    revalidatePath("/admin/categories");
    return success(id ? "Saved." : "Category added.");
  } catch (e) {
    return failure(e);
  }
}

/* ---------------------------------------------------------------- site settings */
const nullable = (s: string | undefined | null) => (s && s.trim() ? s.trim() : null);
export async function saveSettingsAction(_: FormState, fd: FormData): Promise<FormState> {
  try {
    const { supabase } = await staffAction(["super_admin"]);
    const g = (k: string) => String(fd.get(k) ?? "");
    const phoneOrNull = (k: string) => {
      const v = nullable(g(k));
      if (v && !/^\+?[0-9 -]{6,20}$/.test(v)) throw new Error(`invalid:${k}`);
      return v ? v.replace(/[ -]/g, "") : null;
    };
    let helplines: unknown;
    let social: unknown;
    try {
      helplines = z
        .array(
          z.object({
            label_ta: z.string().min(1),
            label_en: z.string().min(1),
            phone: z.string().regex(/^\+?[0-9]{3,15}$/),
          }),
        )
        .parse(JSON.parse(g("emergency_helplines") || "[]"));
      social = z
        .array(z.object({ label: z.string().min(1), url: z.string().url().startsWith("https://") }))
        .parse(JSON.parse(g("social_links") || "[]"));
    } catch {
      return {
        ok: false,
        message: "Helplines or social links are not valid JSON in the shown format.",
      };
    }
    const lat = nullable(g("office_lat"));
    const lng = nullable(g("office_lng"));
    const email = nullable(g("office_email"));
    if (email && !z.string().email().safeParse(email).success)
      return { ok: false, message: "Office email is not valid." };
    const rows: { key: string; value: unknown }[] = [
      { key: "monsoon_mode", value: fd.get("monsoon_mode") === "on" },
      { key: "election_mode", value: fd.get("election_mode") === "on" },
      { key: "maintenance_mode", value: fd.get("maintenance_mode") === "on" },
      {
        key: "leader_title",
        value: {
          ta: nullable(g("leader_title_ta")),
          en: nullable(g("leader_title_en")),
          placeholder:
            "Chennai North-West District Party Secretary, Kolathur Assembly Constituency",
        },
      },
      { key: "office_phone", value: phoneOrNull("office_phone") },
      { key: "office_whatsapp", value: phoneOrNull("office_whatsapp") },
      { key: "office_email", value: email },
      {
        key: "office_address",
        value: { ta: nullable(g("office_address_ta")), en: nullable(g("office_address_en")) },
      },
      {
        key: "office_hours",
        value: { ta: nullable(g("office_hours_ta")), en: nullable(g("office_hours_en")) },
      },
      { key: "office_location", value: lat && lng ? { lat: Number(lat), lng: Number(lng) } : null },
      { key: "emergency_helplines", value: helplines },
      { key: "social_links", value: social },
    ];
    const now = new Date().toISOString();
    const { error } = await supabase
      .from("site_settings")
      .upsert(rows.map((r) => ({ key: r.key, value: r.value as never, updated_at: now })));
    if (error) return failure(error);
    publicSite();
    return success("Settings saved. The public site is updated.");
  } catch (e) {
    if (e instanceof Error && e.message.startsWith("invalid:"))
      return {
        ok: false,
        message: `${e.message.slice(8).replace("_", " ")} is not a valid phone number.`,
      };
    return failure(e);
  }
}

/* ---------------------------------------------------------------- activities */
const activitySchema = z.object({
  id: z
    .string()
    .regex(UUID)
    .optional()
    .or(z.literal("").transform(() => undefined)),
  kind: z.enum(["meeting", "field_visit", "welfare", "event"]),
  title_ta: str(200).min(3),
  title_en: opt(200),
  body_ta: opt(5000),
  body_en: opt(5000),
  happened_on: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  published: bool,
  cover_path: opt(300),
  photo_paths: z
    .string()
    .optional()
    .transform((v) =>
      v
        ? v
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean)
            .slice(0, 24)
        : [],
    ),
});
const assetPath = /^activities\/[0-9a-f-]{36}\.(jpg|jpeg|png|webp|avif)$/;

export async function saveActivityAction(_: FormState, fd: FormData): Promise<FormState> {
  try {
    const { supabase, userId } = await staffAction(["super_admin", "coordinator"]);
    const d = parse(activitySchema, fd);
    if (isState(d)) return d;
    if (d.cover_path && !assetPath.test(d.cover_path) && !d.cover_path.startsWith("/"))
      return { ok: false, message: "Cover photo path is not valid." };
    if (d.photo_paths.some((p) => !assetPath.test(p)))
      return { ok: false, message: "A gallery photo path is not valid." };
    const { id, ...row } = d;
    const { error } = id
      ? await supabase.from("activities").update(row).eq("id", id)
      : await supabase.from("activities").insert({ ...row, created_by: userId });
    if (error) return failure(error);
    publicSite();
    revalidatePath("/admin/activities");
    return success(id ? "Saved." : "Activity created.");
  } catch (e) {
    return failure(e);
  }
}

export async function deleteActivityAction(_: FormState, fd: FormData): Promise<FormState> {
  try {
    const { supabase } = await staffAction(["super_admin", "coordinator"]);
    const id = z.string().regex(UUID).parse(fd.get("id"));
    const { error } = await supabase.from("activities").delete().eq("id", id);
    if (error) return failure(error);
    publicSite();
    revalidatePath("/admin/activities");
    return success("Deleted.");
  } catch (e) {
    return failure(e);
  }
}

/* ---------------------------------------------------------------- requests (volunteers, appointments, data) */
const reqTables = {
  volunteers: ["new", "contacted", "active", "inactive"],
  appointments: ["requested", "scheduled", "done", "declined"],
  data_requests: ["open", "in_progress", "done", "rejected"],
} as const;

export async function setRequestStatusAction(_: FormState, fd: FormData): Promise<FormState> {
  try {
    const table = String(fd.get("table")) as keyof typeof reqTables;
    if (!(table in reqTables)) return failure("not_allowed");
    const { supabase } = await staffAction(
      table === "data_requests" ? ["super_admin"] : ["super_admin", "coordinator"],
    );
    const id = z.string().regex(UUID).parse(fd.get("id"));
    const status = String(fd.get("status"));
    if (!(reqTables[table] as readonly string[]).includes(status)) return failure("not_allowed");
    const { error, count } = await supabase
      .from(table)
      .update({ status } as never, { count: "exact" })
      .eq("id", id);
    if (error) return failure(error);
    if (!count) return failure("not_allowed");
    revalidatePath("/admin/requests");
    return success("Updated.");
  } catch (e) {
    return failure(e);
  }
}

/* ---------------------------------------------------------------- staff (super_admin) */
const staffSchema = z.object({
  user_id: z.string().regex(UUID),
  display_name: str(80).min(1),
  role: z.enum(["super_admin", "coordinator", "volunteer"]),
  phone: opt(20),
  area_ids: z.array(z.coerce.number().int()).default([]),
  active: bool,
});

export async function saveStaffAction(_: FormState, fd: FormData): Promise<FormState> {
  try {
    const { supabase, userId } = await staffAction(["super_admin"]);
    const r = staffSchema.safeParse({ ...Object.fromEntries(fd), area_ids: fd.getAll("area_ids") });
    if (!r.success) return { ok: false, message: r.error.issues[0]?.message ?? "Invalid" };
    const { user_id, ...row } = r.data;
    if (user_id === userId && (row.role !== "super_admin" || !row.active))
      return { ok: false, message: "You can't remove your own super admin access." };
    const { error } = await supabase.from("staff").update(row).eq("user_id", user_id);
    if (error) return failure(error);
    revalidatePath("/admin/staff");
    return success();
  } catch (e) {
    return failure(e);
  }
}

/**
 * Creates a staff login. Needs the service-role key (server only) to create the auth user.
 * Returns a one-time temporary password; the person sets up their authenticator at first sign-in.
 */
export async function createStaffAction(_: FormState, fd: FormData): Promise<FormState> {
  try {
    const { supabase } = await staffAction(["super_admin"]);
    const r = z
      .object({
        email: z.string().trim().toLowerCase().email(),
        display_name: str(80).min(1),
        role: z.enum(["super_admin", "coordinator", "volunteer"]),
        area_ids: z.array(z.coerce.number().int()).default([]),
      })
      .safeParse({ ...Object.fromEntries(fd), area_ids: fd.getAll("area_ids") });
    if (!r.success) return { ok: false, message: r.error.issues[0]?.message ?? "Invalid" };
    const tempPassword = randomBytes(12).toString("base64url");
    const admin = createAdminClient();
    const created = await admin.auth.admin.createUser({
      email: r.data.email,
      password: tempPassword,
      email_confirm: true,
    });
    if (created.error || !created.data.user)
      return { ok: false, message: created.error?.message ?? "Could not create the login." };
    const { error } = await supabase.from("staff").insert({
      user_id: created.data.user.id,
      display_name: r.data.display_name,
      role: r.data.role,
      area_ids: r.data.area_ids,
      active: true,
    });
    if (error) {
      await admin.auth.admin.deleteUser(created.data.user.id);
      return failure(error);
    }
    revalidatePath("/admin/staff");
    return {
      ok: true,
      message: `Created. Temporary password (shown once, share it privately): ${tempPassword}`,
    };
  } catch (e) {
    return failure(e);
  }
}

import "server-only";
import { redirect } from "next/navigation";
import { hasSupabase } from "@/lib/env";
import type { Database } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";

export type StaffRole = Database["public"]["Enums"]["staff_role"];
export type StaffContext = {
  userId: string;
  email: string | null;
  role: StaffRole;
  displayName: string;
  areaIds: number[];
  supabase: Awaited<ReturnType<typeof createClient>>;
};

type Check =
  | { ok: true; ctx: StaffContext }
  | { ok: false; reason: "no_backend" | "signed_out" | "not_staff" | "needs_mfa" | "forbidden" };

/**
 * Who is calling, and may they use the staff panel? Staff must be active in `staff` and have
 * passed a TOTP second factor (aal2). The database enforces the same rule in is_staff().
 */
export async function checkStaff(roles?: StaffRole[]): Promise<Check> {
  if (!hasSupabase()) return { ok: false, reason: "no_backend" };
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || user.is_anonymous) return { ok: false, reason: "signed_out" };
  const { data: staff } = await supabase
    .from("staff")
    .select("role, display_name, area_ids, active")
    .eq("user_id", user.id)
    .maybeSingle();
  if (!staff?.active) return { ok: false, reason: "not_staff" };
  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aal?.currentLevel !== "aal2") return { ok: false, reason: "needs_mfa" };
  if (roles && !roles.includes(staff.role)) return { ok: false, reason: "forbidden" };
  return {
    ok: true,
    ctx: {
      userId: user.id,
      email: user.email ?? null,
      role: staff.role,
      displayName: staff.display_name,
      areaIds: staff.area_ids,
      supabase,
    },
  };
}

/** For pages: sends the visitor to the right step instead of showing a page they can't use. */
export async function requireStaff(roles?: StaffRole[]): Promise<StaffContext> {
  const r = await checkStaff(roles);
  if (r.ok) return r.ctx;
  switch (r.reason) {
    case "needs_mfa":
      redirect("/admin/mfa");
    case "forbidden":
      redirect("/admin?error=forbidden");
    case "not_staff":
      redirect("/admin/login?error=not_staff");
    default:
      redirect("/admin/login");
  }
}

/** For server actions: throws instead of redirecting. */
export async function staffAction(roles?: StaffRole[]): Promise<StaffContext> {
  const r = await checkStaff(roles);
  if (!r.ok) throw new Error(r.reason);
  return r.ctx;
}

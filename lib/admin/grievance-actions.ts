"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

// Postgres uuid shape (any version; demo rows use simple patterned ids).
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
import { staffAction } from "./auth";
import { failure, success, type FormState } from "./result";
import { GRIEVANCE_STATUSES } from "@/lib/categories";

const uuid = z.string().regex(UUID);

function refresh(id?: string) {
  revalidatePath("/admin");
  if (id) revalidatePath(`/admin/grievances/${id}`);
}

export async function setStatusAction(_: FormState, fd: FormData): Promise<FormState> {
  try {
    const { supabase } = await staffAction();
    const p = z
      .object({
        id: uuid,
        status: z.enum(GRIEVANCE_STATUSES),
        note_ta: z.string().trim().min(3, "public_note_required").max(2000),
        note_en: z.string().trim().max(2000).optional(),
      })
      .safeParse(Object.fromEntries(fd));
    if (!p.success) return failure(p.error.issues[0]?.message ?? "invalid");
    const { error } = await supabase.rpc("staff_set_status", {
      p_id: p.data.id,
      p_status: p.data.status,
      p_note_ta: p.data.note_ta,
      p_note_en: p.data.note_en ?? "",
    });
    if (error) return failure(error);
    refresh(p.data.id);
    return success("Status updated. The citizen sees your public note.");
  } catch (e) {
    return failure(e);
  }
}

export async function assignAction(_: FormState, fd: FormData): Promise<FormState> {
  try {
    const { supabase } = await staffAction(["super_admin", "coordinator"]);
    const id = uuid.parse(fd.get("id"));
    const assignee = uuid.safeParse(fd.get("assignee"));
    if (!assignee.success) return failure("invalid_assignee");
    const { error } = await supabase.rpc("staff_assign", { p_id: id, p_assignee: assignee.data });
    if (error) return failure(error);
    refresh(id);
    return success("Assigned.");
  } catch (e) {
    return failure(e);
  }
}

export async function bulkAssignAction(ids: string[], assignee: string): Promise<FormState> {
  try {
    const { supabase } = await staffAction(["super_admin", "coordinator"]);
    const list = z.array(uuid).min(1).max(200).parse(ids);
    const who = uuid.safeParse(assignee);
    if (!who.success) return failure("invalid_assignee");
    let done = 0;
    for (const id of list) {
      const { error } = await supabase.rpc("staff_assign", { p_id: id, p_assignee: who.data });
      if (!error) done++;
    }
    refresh();
    return done === list.length
      ? success(`Assigned ${done} ticket${done === 1 ? "" : "s"}.`)
      : {
          ok: false,
          message: `Assigned ${done} of ${list.length}. Some tickets were not allowed.`,
        };
  } catch (e) {
    return failure(e);
  }
}

export async function addNoteAction(_: FormState, fd: FormData): Promise<FormState> {
  try {
    const { supabase } = await staffAction();
    const id = uuid.parse(fd.get("id"));
    const note = String(fd.get("note") ?? "").trim();
    if (note.length < 2) return failure("note_required");
    const { error } = await supabase.rpc("staff_add_note", {
      p_id: id,
      p_note: note.slice(0, 2000),
    });
    if (error) return failure(error);
    refresh(id);
    return success("Internal note added. Citizens never see it.");
  } catch (e) {
    return failure(e);
  }
}

export async function markDuplicateAction(_: FormState, fd: FormData): Promise<FormState> {
  try {
    const { supabase } = await staffAction(["super_admin", "coordinator"]);
    const id = uuid.parse(fd.get("id"));
    const ticket = String(fd.get("ticket") ?? "")
      .trim()
      .toUpperCase();
    const { data: other } = await supabase
      .from("grievances")
      .select("id")
      .eq("ticket_no", ticket)
      .maybeSingle();
    if (!other) return failure("invalid_duplicate");
    const { error } = await supabase.rpc("staff_mark_duplicate", { p_id: id, p_of: other.id });
    if (error) return failure(error);
    refresh(id);
    return success(`Closed as a duplicate of ${ticket}.`);
  } catch (e) {
    return failure(e);
  }
}

/** Reveals the citizen's mobile (logged in the audit log). */
export async function revealPhoneAction(
  id: string,
): Promise<{ phone: string | null; error?: string }> {
  try {
    const { supabase } = await staffAction();
    const { data, error } = await supabase.rpc("staff_reveal_phone", { p_id: uuid.parse(id) });
    if (error) return { phone: null, error: failure(error)?.message };
    return { phone: data ?? null };
  } catch (e) {
    return { phone: null, error: failure(e)?.message };
  }
}

/** Records a resolution photo already uploaded to grievance-media/staff/{id}/… by the browser. */
export async function attachResolutionPhotoAction(id: string, path: string): Promise<FormState> {
  try {
    const { supabase, userId } = await staffAction();
    const gid = uuid.parse(id);
    if (!new RegExp(`^staff/${gid}/[0-9a-f-]{36}\\.(jpg|jpeg|png|webp)$`).test(path)) {
      return failure("not_allowed");
    }
    const { error } = await supabase
      .from("media")
      .insert({ grievance_id: gid, kind: "resolution_photo", path, uploaded_by: userId });
    if (error) return failure(error);
    refresh(gid);
    return success("Resolution photo added.");
  } catch (e) {
    return failure(e);
  }
}

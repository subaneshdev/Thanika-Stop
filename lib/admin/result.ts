export type FormState = { ok: boolean; message: string } | null;

const MESSAGES: Record<string, string> = {
  not_allowed: "You don't have permission to do that.",
  public_note_required: "Write a public note in Tamil (at least 3 characters).",
  note_required: "Write a note first.",
  invalid_assignee: "Pick an active staff member.",
  invalid_duplicate: "That ticket number was not found (or is this same ticket).",
  signed_out: "Your session ended. Sign in again.",
  needs_mfa: "Verify with your authenticator app again.",
  not_staff: "This account is not active staff.",
  forbidden: "Your role can't do that.",
  no_backend: "Supabase is not configured.",
};

export function failure(e: unknown): FormState {
  const raw =
    e instanceof Error
      ? e.message
      : typeof e === "object" && e && "message" in e
        ? String((e as { message: unknown }).message)
        : String(e);
  const key = Object.keys(MESSAGES).find((k) => raw.includes(k));
  return { ok: false, message: key ? MESSAGES[key]! : "Something went wrong. Please try again." };
}

export const success = (message = "Saved."): FormState => ({ ok: true, message });

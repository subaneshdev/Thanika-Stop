/** Maps a Postgres/RPC error message to an i18n key under "errors". */
const KNOWN = [
  "rate_limited",
  "not_authenticated",
  "maintenance",
  "not_allowed",
  "consent_required",
  "invalid_phone",
  "invalid_area",
  "invalid_category",
  "reason_required",
] as const;

export function errorKey(message: string | undefined | null): string {
  if (!message) return "generic";
  const hit = KNOWN.find((k) => message.includes(k));
  if (!hit) return "generic";
  if (hit === "consent_required") return "consent";
  if (hit === "invalid_phone") return "mobile";
  if (hit === "invalid_area") return "area";
  if (hit === "invalid_category") return "category";
  if (hit === "reason_required") return "reason";
  return hit;
}

export type ActionResult<T> = ({ ok: true } & T) | { ok: false; error: string };

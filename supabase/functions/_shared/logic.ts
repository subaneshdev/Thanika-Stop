// Pure helpers shared by the Edge Functions (no Deno APIs, so Vitest can test them too).

export type Lang = "ta" | "en";
export type Status = "received" | "assigned" | "in_progress" | "resolved" | "closed" | "rejected";

export const STATUS_LABEL: Record<Status, { ta: string; en: string }> = {
  received: { ta: "பெறப்பட்டது", en: "Received" },
  assigned: { ta: "ஒப்படைக்கப்பட்டது", en: "Assigned" },
  in_progress: { ta: "நடவடிக்கையில்", en: "In progress" },
  resolved: { ta: "தீர்க்கப்பட்டது", en: "Resolved" },
  closed: { ta: "மூடப்பட்டது", en: "Closed" },
  rejected: { ta: "நிராகரிக்கப்பட்டது", en: "Rejected" },
};

export function statusLabel(status: string | null, lang: Lang) {
  return STATUS_LABEL[(status ?? "received") as Status]?.[lang] ?? status ?? "";
}

export function trackUrl(siteUrl: string, lang: Lang, ticket: string) {
  return `${siteUrl.replace(/\/+$/, "")}/${lang}/track?t=${encodeURIComponent(ticket)}`;
}

/** Constant-time comparison for the shared webhook secret. */
export function safeEqual(a: string, b: string) {
  if (!a || !b) return false;
  const ea = new TextEncoder().encode(a);
  const eb = new TextEncoder().encode(b);
  let diff = ea.length ^ eb.length;
  for (let i = 0; i < Math.max(ea.length, eb.length); i++) diff |= (ea[i] ?? 0) ^ (eb[i] ?? 0);
  return diff === 0;
}

/** WhatsApp Cloud API wants the number with country code and no plus sign. */
export function waNumber(phone: string | null | undefined) {
  const d = (phone ?? "").replace(/\D/g, "");
  if (/^[6-9]\d{9}$/.test(d)) return `91${d}`;
  if (/^91[6-9]\d{9}$/.test(d)) return d;
  return null; // demo numbers (00000…) and anything malformed are never messaged
}

export type Retention = { media_months_after_close: number; anonymise_years_after_close: number };

export function retentionCutoffs(r: Partial<Retention> | null | undefined, now = new Date()) {
  const months = Math.max(1, Number(r?.media_months_after_close ?? 12));
  const years = Math.max(1, Number(r?.anonymise_years_after_close ?? 3));
  const media = new Date(now);
  media.setUTCMonth(media.getUTCMonth() - months);
  const anon = new Date(now);
  anon.setUTCFullYear(anon.getUTCFullYear() - years);
  return { mediaBefore: media.toISOString(), anonymiseBefore: anon.toISOString() };
}

export function overdueDays(dueAt: string, now = Date.now()) {
  return Math.max(0, Math.floor((now - new Date(dueAt).getTime()) / 86_400_000));
}

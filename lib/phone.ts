// The reserved demo range (+91 00000 xxxxx) used by the local seed works only when enabled.
const allowDemo = process.env.NEXT_PUBLIC_ALLOW_DEMO_NUMBERS === "1";

/** Indian mobile numbers: 10 digits starting 6–9. Stored as 91XXXXXXXXXX (no +). */
export function normalizeIndianMobile(input: string): string | null {
  const digits = input.replace(/\D/g, "");
  const local = digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : digits;
  if (!/^[6-9]\d{9}$/.test(local) && !(allowDemo && /^0{5}\d{5}$/.test(local))) return null;
  return `91${local}`;
}

/** E.164 for the Supabase auth API. */
export const toE164 = (normalized: string) => `+${normalized}`;

/** 98XXXXX210 style mask for staff UI. */
export function maskPhone(phone: string | null | undefined): string {
  if (!phone) return "—";
  const d = phone.replace(/\D/g, "").slice(-10);
  return d.length === 10 ? `${d.slice(0, 2)}XXXXX${d.slice(7)}` : "XXXXXXXXXX";
}

import "server-only";

/**
 * Verifies a Cloudflare Turnstile token.
 * - No Turnstile keys at all: the check is off (the office chose this on 2026-12-12 until keys
 *   are added); the database rate limits still apply.
 * - Site key set but the secret missing: a misconfiguration, so it fails closed in production.
 */
export async function verifyTurnstile(token: string | undefined, ip?: string | null) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    if (!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY) return true;
    return process.env.NODE_ENV !== "production";
  }
  if (!token) return false;
  try {
    const body = new URLSearchParams({ secret, response: token });
    if (ip) body.set("remoteip", ip);
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body,
      cache: "no-store",
    });
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}

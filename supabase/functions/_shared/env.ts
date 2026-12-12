import { createClient } from "npm:@supabase/supabase-js@2";
import { safeEqual } from "./logic.ts";

export const env = (k: string) => Deno.env.get(k) ?? "";

/** Service-role client: runs only inside Edge Functions, never in a browser. */
export function admin() {
  return createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** Every function is called by the database (pg_net / pg_cron) with a shared secret header. */
export function authorised(req: Request) {
  return (
    req.method === "POST" &&
    safeEqual(req.headers.get("x-webhook-secret") ?? "", env("WEBHOOK_SECRET"))
  );
}

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

export const siteUrl = () => env("SITE_URL") || "https://thanikastop.in";

import { createServerClient } from "@supabase/ssr";
import type { NextRequest, NextResponse } from "next/server";
import { hasSupabase, publicEnv } from "@/lib/env";

/** Refreshes the Supabase auth session cookie on the response produced by next-intl. */
export async function updateSession(request: NextRequest, response: NextResponse) {
  if (!hasSupabase()) return response;
  const supabase = createServerClient(publicEnv.supabaseUrl, publicEnv.supabaseAnonKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (toSet) => {
        toSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  await supabase.auth.getUser();
  return response;
}

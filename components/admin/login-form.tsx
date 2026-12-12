"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";

export function LoginForm({ initialError }: { initialError: string | null }) {
  const router = useRouter();
  const [error, setError] = useState(initialError);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const fd = new FormData(e.currentTarget);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: String(fd.get("email") ?? "").trim(),
      password: String(fd.get("password") ?? ""),
    });
    if (error) {
      setBusy(false);
      setError(loginError(error.code, error.status, error.name));
      return;
    }
    router.replace("/admin/mfa");
    router.refresh();
  }

  return (
    <form method="post" onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" autoComplete="username" required />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </div>
      {error && (
        <p role="alert" className="text-sm font-semibold text-tvk-red">
          {error}
        </p>
      )}
      <Button type="submit" disabled={busy} className="w-full">
        {busy ? "Signing in…" : "Continue"}
      </Button>
    </form>
  );
}

/** Clear reasons for the setup problems an office admin can fix; credentials stay generic. */
function loginError(code?: string, status?: number, name?: string) {
  if (code === "email_not_confirmed")
    return "This email isn't confirmed yet. In Supabase → Authentication → Users, confirm the user (or re-add it with Auto confirm).";
  if (code === "email_provider_disabled")
    return "Email sign-in is turned off. In Supabase → Authentication → Sign In / Providers, turn Email on (keep sign-ups off).";
  if (name === "AuthRetryableFetchError" || status === 0 || (status ?? 0) >= 500)
    return "Can't reach the sign-in server. Check NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY on Vercel, then redeploy.";
  if (code === "over_request_rate_limit" || status === 429)
    return "Too many attempts. Wait a few minutes and try again.";
  return "Wrong email or password.";
}

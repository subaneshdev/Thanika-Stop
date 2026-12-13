"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";

type State =
  | { step: "loading" }
  | { step: "verify"; factorId: string }
  | { step: "enroll"; factorId: string; qr: string; secret: string };

/** TOTP second factor: enrol once with an authenticator app, then enter a 6-digit code at each sign-in. */
export function MfaForm() {
  const router = useRouter();
  const [state, setState] = useState<State>({ step: "loading" });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    (async () => {
      const { data, error } = await supabase.auth.mfa.listFactors();
      if (error) return setError("Could not load your security settings. Sign in again.");
      const verified = data.totp.find((f) => f.status === "verified");
      if (verified) return setState({ step: "verify", factorId: verified.id });
      // Clean up half-finished enrolments, then start a fresh one.
      for (const f of data.all.filter((f) => f.factor_type === "totp" && f.status !== "verified")) {
        await supabase.auth.mfa.unenroll({ factorId: f.id });
      }
      const enrolled = await supabase.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: `Kolathur Kural ${new Date().toISOString().slice(0, 10)}`,
      });
      if (enrolled.error) return setError("Could not start set-up. Try again.");
      setState({
        step: "enroll",
        factorId: enrolled.data.id,
        qr: enrolled.data.totp.qr_code,
        secret: enrolled.data.totp.secret,
      });
    })();
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state.step === "loading") return;
    setBusy(true);
    setError(null);
    const code = String(new FormData(e.currentTarget).get("code") ?? "").replace(/\s/g, "");
    const supabase = createClient();
    const { error } = await supabase.auth.mfa.challengeAndVerify({
      factorId: state.factorId,
      code,
    });
    if (error) {
      setBusy(false);
      setError("That code didn't work. Check the time on your phone and try the newest code.");
      return;
    }
    router.replace("/admin");
    router.refresh();
  }

  async function signOut() {
    await createClient().auth.signOut();
    router.replace("/admin/login");
  }

  if (state.step === "loading")
    return <p className="text-sm text-charcoal">{error ?? "Loading…"}</p>;

  return (
    <form method="post" onSubmit={onSubmit} className="space-y-4">
      {state.step === "enroll" ? (
        <div className="space-y-3 text-sm text-charcoal">
          <p>
            Staff accounts need a second step. Scan this code with an authenticator app (Google
            Authenticator, Microsoft Authenticator, Authy), then enter the 6-digit code.
          </p>
          {/* eslint-disable-next-line @next/next/no-img-element -- data URL from Supabase */}
          <img
            src={state.qr}
            alt="QR code for your authenticator app"
            className="mx-auto size-44 rounded-lg border border-border bg-white p-2"
          />
          <p className="text-xs">
            Can&apos;t scan? Enter this key:{" "}
            <code className="font-mono break-all select-all" data-testid="totp-secret">
              {state.secret}
            </code>
          </p>
        </div>
      ) : (
        <p className="text-sm text-charcoal">Enter the 6-digit code from your authenticator app.</p>
      )}
      <div className="space-y-1.5">
        <Label htmlFor="code">6-digit code</Label>
        <Input
          id="code"
          name="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9 ]{6,7}"
          maxLength={7}
          required
          autoFocus
          className="font-mono text-lg tracking-[0.3em]"
        />
      </div>
      {error && (
        <p role="alert" className="text-sm font-semibold text-tvk-red">
          {error}
        </p>
      )}
      <Button type="submit" disabled={busy} className="w-full">
        {busy ? "Checking…" : "Verify"}
      </Button>
      <button
        type="button"
        onClick={signOut}
        className="w-full text-center text-sm text-charcoal underline"
      >
        Use a different account
      </button>
    </form>
  );
}

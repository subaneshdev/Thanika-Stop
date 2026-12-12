"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { TurnstileField } from "@/components/turnstile";
import { Button } from "@/components/ui/button";
import { Checkbox, Input } from "@/components/ui/input";
import { subscribeUpdates } from "@/lib/actions/forms";

export function SubscribeForm({ locale }: { locale: string }) {
  const t = useTranslations("home");
  const te = useTranslations("errors");
  const tf = useTranslations("form");
  const [mobile, setMobile] = useState("");
  const [consent, setConsent] = useState(false);
  const [token, setToken] = useState<string>();
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  if (state === "done")
    return (
      <p role="status" className="rounded-card bg-white/10 p-4 text-lg font-semibold">
        {t("waDone")}
      </p>
    );

  return (
    <form
      method="post"
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setError(null);
        if (!consent) return setError(te("consent"));
        setState("busy");
        const r = await subscribeUpdates({
          mobile,
          lang: locale === "en" ? "en" : "ta",
          turnstileToken: token,
        });
        if (r.ok) setState("done");
        else {
          setError(te(r.error as never));
          setState("idle");
        }
      }}
    >
      <label htmlFor="wa-mobile" className="block font-semibold">
        {tf("mobile")}
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Input
          id="wa-mobile"
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          value={mobile}
          onChange={(e) => setMobile(e.target.value)}
          placeholder="98XXXXXXXX"
          className="sm:max-w-xs"
          aria-describedby={error ? "wa-error" : undefined}
        />
        <Button type="submit" variant="secondary" disabled={state === "busy"}>
          {t("waSubmit")}
        </Button>
      </div>
      <label className="flex items-start gap-3 text-sm">
        <Checkbox checked={consent} onChange={(e) => setConsent(e.target.checked)} />
        <span>{t("waConsent")}</span>
      </label>
      <TurnstileField onToken={setToken} />
      {error ? (
        <p id="wa-error" role="alert" className="font-semibold text-tvk-yellow">
          {error}
        </p>
      ) : null}
    </form>
  );
}

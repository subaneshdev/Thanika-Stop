"use client";

import { Turnstile } from "@marsidev/react-turnstile";
import { useLocale } from "next-intl";
import { publicEnv } from "@/lib/env";

/** Cloudflare Turnstile widget. Renders nothing when no site key is configured (local dev). */
export function TurnstileField({ onToken }: { onToken: (token: string | undefined) => void }) {
  const locale = useLocale();
  if (!publicEnv.turnstileSiteKey) return null;
  return (
    <Turnstile
      siteKey={publicEnv.turnstileSiteKey}
      options={{ language: locale === "en" ? "en" : "ta", size: "flexible", theme: "light" }}
      onSuccess={(t) => onToken(t)}
      onExpire={() => onToken(undefined)}
      onError={() => onToken(undefined)}
    />
  );
}

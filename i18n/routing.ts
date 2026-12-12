import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["ta", "en"],
  defaultLocale: "ta",
  localePrefix: "always",
  // Tamil is the default for everyone; only an explicit choice (cookie) switches to English.
  localeDetection: false,
  localeCookie: { name: "NEXT_LOCALE", maxAge: 60 * 60 * 24 * 365 },
});

export type Locale = (typeof routing.locales)[number];

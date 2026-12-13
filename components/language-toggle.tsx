"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { cn } from "@/lib/utils";

export function LanguageToggle({ inverted }: { inverted?: boolean }) {
  const t = useTranslations("lang");
  const locale = useLocale();
  const pathname = usePathname();

  return (
    <nav aria-label={t("label")} className="flex items-center gap-1 text-sm font-semibold">
      {routing.locales.map((l, i) => (
        <span key={l} className="flex items-center gap-1">
          {i > 0 && (
            <span aria-hidden className="text-silver max-[359px]:hidden">
              |
            </span>
          )}
          <Link
            href={pathname}
            locale={l}
            aria-current={l === locale ? "true" : undefined}
            className={cn(
              "inline-flex min-h-12 min-w-11 items-center justify-center rounded-input px-1.5 sm:min-w-12 sm:px-2",
              l === locale
                ? inverted
                  ? "text-tvk-yellow underline underline-offset-4"
                  : "text-tvk-red underline underline-offset-4"
                : inverted
                  ? "text-white"
                  : "text-charcoal",
            )}
          >
            {t(l)}
          </Link>
        </span>
      ))}
    </nav>
  );
}

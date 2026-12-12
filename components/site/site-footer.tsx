import { getLocale, getTranslations } from "next-intl/server";
import {
  Bunting,
  Bus,
  Fish,
  Gopuram,
  LakeHorizon,
  Stamp600099,
} from "@/components/kolathur-vectors";
import { Logo } from "@/components/logo";
import { Link } from "@/i18n/navigation";
import { getSettings, pick } from "@/lib/data";

export async function SiteFooter() {
  const [t, tn, locale, settings] = await Promise.all([
    getTranslations("footer"),
    getTranslations("nav"),
    getLocale(),
    getSettings(),
  ]);
  const leaderTitle = pick(locale, settings.leader_title?.ta, settings.leader_title?.en);
  const address = pick(locale, settings.office_address?.ta, settings.office_address?.en);
  const pending = locale === "en" ? "To be added soon" : "விரைவில் சேர்க்கப்படும்";

  return (
    <footer className="relative mt-24 overflow-hidden bg-tvk-maroon pb-24 text-white md:pb-10">
      <Bunting animated className="absolute inset-x-0 -top-1 h-8 w-full" />
      <div aria-hidden className="relative mx-auto h-28 max-w-7xl px-4 pt-10 sm:px-6">
        <div className="absolute inset-x-4 bottom-0 flex items-end gap-6 opacity-90 sm:inset-x-6 [&_svg]:stroke-white">
          <Gopuram className="h-24 w-auto" />
          <Gopuram className="hidden h-16 w-auto sm:block" />
          <Bus className="ml-auto h-12 w-auto" />
        </div>
        <LakeHorizon className="absolute inset-x-0 -bottom-3 h-6 w-full [&_path]:stroke-white/70" />
        <div className="absolute top-8 left-1/3 [--swim-distance:180px]">
          <Fish animated className="h-6 w-auto" />
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 pt-12 sm:px-6 md:grid-cols-4">
        <div className="space-y-4">
          <Logo inverted />
          <p className="max-w-xs text-sm text-white/85">
            {locale === "en"
              ? "Your stop for every problem — we ride with you till it's solved."
              : "உங்கள் குறைக்கு இங்கே ஒரு நிறுத்தம், தீர்வு வரை எங்கள் பயணம்"}
          </p>
          <div className="text-sm">
            <p className="font-bold text-tvk-yellow">{t("officeOf")}</p>
            {leaderTitle ? <p className="max-w-xs text-white/85">{leaderTitle}</p> : null}
          </div>
          <Stamp600099 className="h-20 w-20 [&_*]:stroke-white [&_text]:fill-white" />
        </div>

        <nav aria-label={t("quick")}>
          <h2 className="mb-3 text-sm font-bold tracking-wider text-tvk-yellow uppercase">
            {t("quick")}
          </h2>
          <ul className="space-y-2">
            {(["grievance", "track", "my", "activities", "kolathur"] as const).map((k) => (
              <li key={k}>
                <Link href={`/${k}`} className="inline-block py-1 hover:underline">
                  {tn(k)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label={t("engage")}>
          <h2 className="mb-3 text-sm font-bold tracking-wider text-tvk-yellow uppercase">
            {t("engage")}
          </h2>
          <ul className="space-y-2">
            {(["volunteer", "transparency", "contact", "privacy"] as const).map((k) => (
              <li key={k}>
                <Link href={`/${k}`} className="inline-block py-1 hover:underline">
                  {tn(k)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="mb-3 text-sm font-bold tracking-wider text-tvk-yellow uppercase">
            {t("office")}
          </h2>
          <address className="space-y-2 text-sm text-white/90 not-italic">
            <p>{address || pending}</p>
            <p>
              {settings.office_phone ? (
                <a href={`tel:${settings.office_phone}`} className="hover:underline">
                  {settings.office_phone}
                </a>
              ) : (
                pending
              )}
            </p>
            {settings.office_email ? (
              <p>
                <a href={`mailto:${settings.office_email}`} className="hover:underline">
                  {settings.office_email}
                </a>
              </p>
            ) : null}
          </address>
          <h2 className="mt-6 mb-3 text-sm font-bold tracking-wider text-tvk-yellow uppercase">
            {t("social")}
          </h2>
          {settings.social_links?.length ? (
            <ul className="flex flex-wrap gap-3 text-sm">
              {settings.social_links.map((s) => (
                <li key={s.url}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-white/80">{pending}</p>
          )}
        </div>
      </div>

      <div className="mx-auto mt-12 max-w-7xl space-y-2 border-t border-white/20 px-4 pt-6 text-xs text-white/80 sm:px-6">
        <p>{t("aiNote")}</p>
        <p>{t("rights", { year: new Date().getFullYear() })}</p>
      </div>
    </footer>
  );
}

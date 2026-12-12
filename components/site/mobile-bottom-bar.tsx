"use client";

import { FilePlus2, MessageCircle, Phone, Ticket } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

/** Always visible on phones except inside the grievance form. */
export function MobileBottomBar({
  phone,
  whatsapp,
}: {
  phone: string | null;
  whatsapp: string | null;
}) {
  const t = useTranslations("nav");
  const pathname = usePathname();
  if (pathname.startsWith("/grievance")) return null;

  const item =
    "flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[12px] font-semibold";
  return (
    <nav
      aria-label="Quick actions"
      className="fixed inset-x-0 bottom-0 z-40 flex border-t-[3px] border-tvk-yellow bg-ink pb-[env(safe-area-inset-bottom)] text-white md:hidden"
    >
      <Link href="/grievance" className={`${item} bg-tvk-red`}>
        <FilePlus2 aria-hidden className="size-5" />
        {t("barSubmit")}
      </Link>
      <Link href="/track" className={item}>
        <Ticket aria-hidden className="size-5" />
        {t("barTrack")}
      </Link>
      {phone ? (
        <a href={`tel:${phone}`} className={item}>
          <Phone aria-hidden className="size-5" />
          {t("barCall")}
        </a>
      ) : (
        <Link href="/contact" className={item}>
          <Phone aria-hidden className="size-5" />
          {t("barCall")}
        </Link>
      )}
      {whatsapp ? (
        <a
          href={`https://wa.me/${whatsapp.replace(/\D/g, "")}`}
          className={item}
          target="_blank"
          rel="noopener noreferrer"
        >
          <MessageCircle aria-hidden className="size-5" />
          {t("barWhatsapp")}
        </a>
      ) : (
        <Link href="/contact" className={item}>
          <MessageCircle aria-hidden className="size-5" />
          {t("barWhatsapp")}
        </Link>
      )}
    </nav>
  );
}

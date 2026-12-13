"use client";

import { ChevronDown, Menu, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { LanguageToggle } from "@/components/language-toggle";
import { Logo } from "@/components/logo";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

const MAIN = [
  { href: "/", key: "home" },
  { href: "/grievance", key: "grievance" },
  { href: "/track", key: "track" },
  { href: "/activities", key: "activities" },
  { href: "/kolathur", key: "kolathur" },
] as const;
const MORE = [
  { href: "/volunteer", key: "volunteer" },
  { href: "/transparency", key: "transparency" },
  { href: "/contact", key: "contact" },
  { href: "/my", key: "my" },
] as const;

export function SiteHeader() {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const overHero = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setMoreOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!moreOpen) return;
    const onDown = (e: MouseEvent) => {
      if (!moreRef.current?.contains(e.target as Node)) setMoreOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMoreOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [moreOpen]);

  const transparent = overHero && !scrolled && !open;
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      <a
        href="#main"
        className="sr-only z-[100] rounded-md bg-tvk-yellow px-4 py-2 font-semibold text-ink focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        {t("skip")}
      </a>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,color] duration-300",
          transparent
            ? "border-b-[3px] border-transparent bg-transparent text-white"
            : "border-b-[3px] border-tvk-yellow bg-paper/95 text-ink backdrop-blur-sm",
        )}
      >
        <div className="mx-auto flex h-[var(--header-h)] max-w-7xl items-center gap-2 px-3 sm:gap-4 sm:px-6">
          <Link href="/" className="rounded-md" title={t("home")}>
            <Logo inverted={transparent} />
          </Link>

          <nav aria-label="Main" className="ml-auto hidden items-center gap-1 lg:flex">
            {MAIN.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={cn(
                  "rounded-full px-3 py-2 text-[15px] font-semibold whitespace-nowrap transition-colors",
                  isActive(item.href)
                    ? transparent
                      ? "bg-white/15"
                      : "bg-yellow-soft text-ink"
                    : transparent
                      ? "hover:bg-white/10"
                      : "hover:bg-sky-haze",
                )}
              >
                {t(item.key)}
              </Link>
            ))}
            <div className="relative" ref={moreRef}>
              <button
                type="button"
                aria-expanded={moreOpen}
                aria-haspopup="true"
                onClick={() => setMoreOpen((v) => !v)}
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-3 py-2 text-[15px] font-semibold",
                  transparent ? "hover:bg-white/10" : "hover:bg-sky-haze",
                )}
              >
                {t("more")}
                <ChevronDown aria-hidden className="size-4" />
              </button>
              {moreOpen ? (
                <ul className="absolute right-0 mt-2 w-56 overflow-hidden rounded-card border border-border bg-white py-2 text-ink shadow-warm">
                  {MORE.map((item) => (
                    <li key={item.key}>
                      <Link
                        href={item.href}
                        className="block px-4 py-3 font-semibold hover:bg-yellow-soft"
                      >
                        {t(item.key)}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </nav>

          <div className="ml-auto flex items-center gap-1 lg:ml-2">
            <LanguageToggle inverted={transparent} />
            <Link
              href="/grievance"
              className="pressable hidden h-11 items-center rounded-full bg-tvk-red px-5 text-[15px] font-semibold whitespace-nowrap text-white hover:bg-tvk-red-deep sm:inline-flex"
            >
              {t("submit")}
            </Link>
            <button
              type="button"
              className="inline-flex size-11 items-center justify-center rounded-full sm:size-12 lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? t("close") : t("menu")}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X aria-hidden /> : <Menu aria-hidden />}
            </button>
          </div>
        </div>
      </header>

      {open ? (
        <div
          id="mobile-menu"
          className="fixed inset-0 z-40 overflow-y-auto bg-tvk-red pt-[calc(var(--header-h)+12px)] pb-28 text-white lg:hidden"
        >
          <nav aria-label="Mobile" className="mx-auto flex max-w-xl flex-col px-6">
            {[...MAIN, ...MORE].map((item) => (
              <Link
                key={item.key}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className="border-b border-white/20 py-3 text-[clamp(28px,8vw,40px)] leading-tight font-semibold"
                style={{ fontFamily: "var(--font-display-ta)" }}
              >
                {t(item.key)}
              </Link>
            ))}
            <Link
              href="/grievance"
              className="mt-8 inline-flex h-14 items-center justify-center rounded-full bg-tvk-yellow text-lg font-bold text-ink"
            >
              {t("submit")}
            </Link>
          </nav>
        </div>
      ) : null}
    </>
  );
}

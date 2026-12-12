"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export type NavItem = { href: string; label: string };

export function AdminNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Staff panel" className="flex gap-1 overflow-x-auto lg:flex-col">
      {items.map((it) => {
        const active =
          it.href === "/admin"
            ? pathname === "/admin" || pathname.startsWith("/admin/grievances")
            : pathname.startsWith(it.href);
        return (
          <Link
            key={it.href}
            href={it.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "rounded-lg px-3 py-2 text-sm font-semibold whitespace-nowrap text-white/80 hover:bg-white/10 hover:text-white",
              active && "bg-tvk-red text-white",
            )}
          >
            {it.label}
          </Link>
        );
      })}
    </nav>
  );
}

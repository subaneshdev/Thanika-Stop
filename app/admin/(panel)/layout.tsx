import { AdminNav, type NavItem } from "@/components/admin/nav";
import { SignOutButton } from "@/components/admin/sign-out";
import { BusStopSign } from "@/components/kolathur-vectors";
import { requireStaff, type StaffRole } from "@/lib/admin/auth";

export const dynamic = "force-dynamic";

const NAV: (NavItem & { roles?: StaffRole[] })[] = [
  { href: "/admin", label: "Inbox" },
  { href: "/admin/reports", label: "Reports", roles: ["super_admin", "coordinator"] },
  { href: "/admin/activities", label: "Activities", roles: ["super_admin", "coordinator"] },
  { href: "/admin/requests", label: "Requests", roles: ["super_admin", "coordinator"] },
  { href: "/admin/content", label: "Messages", roles: ["super_admin"] },
  { href: "/admin/contacts", label: "Civic contacts", roles: ["super_admin"] },
  { href: "/admin/areas", label: "Areas", roles: ["super_admin"] },
  { href: "/admin/categories", label: "Categories", roles: ["super_admin"] },
  { href: "/admin/settings", label: "Site settings", roles: ["super_admin"] },
  { href: "/admin/staff", label: "Staff", roles: ["super_admin"] },
  { href: "/admin/audit", label: "Audit log", roles: ["super_admin"] },
];

const roleText: Record<StaffRole, string> = {
  super_admin: "Super admin",
  coordinator: "Coordinator",
  volunteer: "Volunteer",
};

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const me = await requireStaff();
  const items = NAV.filter((n) => !n.roles || n.roles.includes(me.role));
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[232px_1fr] lg:bg-[linear-gradient(90deg,var(--ink)_232px,transparent_232px)]">
      <aside className="sticky top-0 z-30 bg-ink px-3 py-3 text-white lg:h-dvh lg:py-5">
        <div className="mb-3 flex items-center justify-between gap-2 px-2 lg:mb-6 lg:block">
          <div className="flex items-center gap-2">
            <BusStopSign className="h-8 w-auto" />
            <span className="font-bold">Kolathur Kural</span>
          </div>
          <div className="text-right lg:mt-4 lg:text-left">
            <p className="text-sm font-semibold">{me.displayName}</p>
            <p className="text-xs text-white/60">{roleText[me.role]}</p>
            <SignOutButton />
          </div>
        </div>
        <AdminNav items={items} />
      </aside>
      <div className="min-w-0 px-4 py-6 lg:px-8">{children}</div>
    </div>
  );
}

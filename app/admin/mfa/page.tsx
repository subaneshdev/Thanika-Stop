import { redirect } from "next/navigation";
import { AuthShell } from "@/components/admin/auth-shell";
import { MfaForm } from "@/components/admin/mfa-form";
import { checkStaff } from "@/lib/admin/auth";

export const metadata = { title: "Two-step verification" };

export default async function MfaPage() {
  const r = await checkStaff();
  if (r.ok) redirect("/admin");
  if (r.reason === "signed_out" || r.reason === "no_backend") redirect("/admin/login");
  if (r.reason === "not_staff") redirect("/admin/login?error=not_staff");
  return (
    <AuthShell title="Two-step verification">
      <MfaForm />
    </AuthShell>
  );
}

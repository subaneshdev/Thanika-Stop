import { redirect } from "next/navigation";
import { AuthShell } from "@/components/admin/auth-shell";
import { LoginForm } from "@/components/admin/login-form";
import { checkStaff } from "@/lib/admin/auth";

export const metadata = { title: "Sign in" };

const errors: Record<string, string> = {
  not_staff: "This account is not an active staff account. Ask the office admin.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const r = await checkStaff();
  if (r.ok) redirect("/admin");
  if (!r.ok && r.reason === "needs_mfa") redirect("/admin/mfa");
  const { error } = await searchParams;
  return (
    <AuthShell title="Staff sign in">
      {r.reason === "no_backend" ? (
        <p className="text-sm text-charcoal">
          Supabase is not configured. Set the environment variables in .env.local.
        </p>
      ) : (
        <LoginForm initialError={error ? (errors[error] ?? null) : null} />
      )}
    </AuthShell>
  );
}

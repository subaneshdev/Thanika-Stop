import { Logo } from "@/components/logo";

export function AuthShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="grid min-h-dvh place-items-center px-4 py-10">
      <div className="w-full max-w-sm rounded-card bg-white p-6 shadow-warm">
        <div className="mb-5 flex items-center justify-between">
          <Logo />
          <span className="rounded-full bg-ink px-2 py-0.5 text-xs font-semibold text-white">
            Staff
          </span>
        </div>
        <h1 className="mb-4 text-xl font-bold text-tvk-maroon">{title}</h1>
        {children}
      </div>
    </main>
  );
}

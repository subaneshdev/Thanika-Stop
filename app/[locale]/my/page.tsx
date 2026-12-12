import { alternates } from "@/lib/seo";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Fish } from "@/components/kolathur-vectors";
import { PageHeader } from "@/components/site/page-header";
import { ForgetDevice } from "@/components/track/forget-device";
import { Button } from "@/components/ui/button";
import { StatusChip } from "@/components/ui/status-chip";
import { Link } from "@/i18n/navigation";
import type { GrievanceStatus } from "@/lib/categories";
import { hasSupabase } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "my" });
  return { title: t("title"), robots: { index: false }, alternates: alternates(locale, "/my") };
}

export default async function MyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, tn] = await Promise.all([getTranslations("my"), getTranslations("nav")]);
  const en = locale === "en";

  let rows: {
    id: string;
    ticket_no: string;
    title: string;
    status: GrievanceStatus;
    created_at: string;
    categories: { name_ta: string; name_en: string } | null;
  }[] = [];
  let signedIn = false;
  if (hasSupabase()) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      signedIn = true;
      const { data } = await supabase
        .from("grievances")
        .select("id, ticket_no, title, status, created_at, categories(name_ta, name_en)")
        .eq("citizen_id", user.id)
        .order("created_at", { ascending: false });
      rows = (data ?? []) as typeof rows;
    }
  }
  const fmt = new Intl.DateTimeFormat(en ? "en-IN" : "ta-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
  });

  return (
    <>
      <PageHeader title={t("title")} intro={t("intro")} />
      <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6">
        {rows.length ? (
          <ul className="grid gap-4 sm:grid-cols-2">
            {rows.map((g) => (
              <li key={g.id}>
                <Link
                  href={`/track?t=${g.ticket_no}`}
                  className="block h-full space-y-2 rounded-card border border-border bg-white p-5 shadow-warm transition-transform hover:-translate-y-0.5"
                >
                  <p className="font-mono font-bold text-tvk-red-deep">{g.ticket_no}</p>
                  <p className="text-lg font-semibold">{g.title}</p>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusChip status={g.status} locale={locale} />
                    <span className="text-sm text-muted-foreground">
                      {g.categories ? (en ? g.categories.name_en : g.categories.name_ta) : ""} ·{" "}
                      {fmt.format(new Date(g.created_at))}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center gap-4 rounded-card bg-white p-10 text-center shadow-warm">
            <div className="[--swim-distance:60px]">
              <Fish animated className="h-12 w-auto" />
            </div>
            <p className="text-lg font-semibold">{t("empty")}</p>
            <div className="flex flex-wrap justify-center gap-3">
              <Button asChild className="pressable">
                <Link href="/grievance">{tn("submit")}</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/track">{tn("track")}</Link>
              </Button>
            </div>
          </div>
        )}
        {signedIn ? <ForgetDevice /> : null}
      </div>
    </>
  );
}

import Link from "next/link";
import { PageTitle, Panel, TextField } from "@/components/admin/fields";
import { ReportView } from "@/components/admin/report-view";
import { SummaryCards, type WeeklySummary } from "@/components/admin/summary-cards";
import { Button } from "@/components/ui/button";
import { requireStaff } from "@/lib/admin/auth";
import { loadReport, parseRange, summarise } from "@/lib/admin/report";

export const metadata = { title: "Reports" };

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string }>;
}) {
  const me = await requireStaff(["super_admin", "coordinator"]);
  const range = parseRange(await searchParams);
  const [rows, { data: weekly }] = await Promise.all([
    loadReport(me, range),
    me.supabase.rpc("staff_weekly_summary"),
  ]);
  const qs = `from=${range.from}&to=${range.to}`;
  return (
    <div className="max-w-6xl space-y-5">
      <PageTitle
        title="Reports"
        intro="Exports contain ticket facts only: no names or phone numbers."
      />
      <Panel>
        <h2 className="mb-3 font-bold">This week</h2>
        <SummaryCards s={weekly as WeeklySummary | null} />
      </Panel>
      <Panel>
        <form method="get" className="flex flex-wrap items-end gap-3">
          <TextField name="from" label="From" type="date" defaultValue={range.from} />
          <TextField name="to" label="To" type="date" defaultValue={range.to} />
          <Button type="submit" size="sm">
            Show
          </Button>
          <Button asChild size="sm" variant="outline">
            <a href={`/admin/export?${qs}`}>Download CSV</a>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link href={`/admin/print?${qs}`} target="_blank">
              Printable / PDF
            </Link>
          </Button>
        </form>
      </Panel>
      <Panel>
        <ReportView s={summarise(rows)} />
      </Panel>
    </div>
  );
}

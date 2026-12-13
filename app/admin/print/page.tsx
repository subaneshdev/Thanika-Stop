import { PrintButton } from "@/components/admin/print-button";
import { ReportView } from "@/components/admin/report-view";
import { requireStaff } from "@/lib/admin/auth";
import { dateOnly, dateTime } from "@/lib/admin/format";
import { loadReport, parseRange, summarise } from "@/lib/admin/report";

export const metadata = { title: "Report" };
export const dynamic = "force-dynamic";

/** Print-friendly report; the browser's "Save as PDF" produces the PDF. */
export default async function PrintReport({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string }>;
}) {
  const me = await requireStaff(["super_admin", "coordinator"]);
  const range = parseRange(await searchParams);
  const rows = await loadReport(me, range);
  return (
    <main className="mx-auto max-w-4xl space-y-6 bg-white p-8 text-ink print:p-0">
      <header className="flex items-start justify-between gap-4 border-b-4 border-tvk-red pb-3">
        <div>
          <h1 className="text-2xl font-bold">Kolathur Kural · Grievance report</h1>
          <p className="text-sm">
            Kolathur · {dateOnly.format(new Date(range.from))} to{" "}
            {dateOnly.format(new Date(range.to))}
          </p>
          <p className="text-xs text-charcoal">
            Generated {dateTime.format(new Date())} by {me.displayName}
          </p>
        </div>
        <PrintButton />
      </header>
      <ReportView s={summarise(rows)} />
      <section>
        <h2 className="mb-2 font-bold">Tickets</h2>
        <table className="w-full text-xs">
          <thead className="border-b text-left">
            <tr>
              <th className="py-1">Ticket</th>
              <th>Received</th>
              <th>Category</th>
              <th>Area</th>
              <th>Status</th>
              <th>Resolved</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.ticket_no} className="border-b border-border">
                <td className="py-1 font-mono">{r.ticket_no}</td>
                <td>{dateOnly.format(new Date(r.created_at))}</td>
                <td>{r.category}</td>
                <td>{r.area}</td>
                <td>{r.status.replace("_", " ")}</td>
                <td>{r.resolved_at ? dateOnly.format(new Date(r.resolved_at)) : "–"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}

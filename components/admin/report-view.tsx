import type { summarise } from "@/lib/admin/report";
import { statusText } from "@/lib/admin/format";

type S = ReturnType<typeof summarise>;

function Bars({
  title,
  rows,
  labels,
}: {
  title: string;
  rows: [string, number][];
  labels?: Record<string, string>;
}) {
  const max = Math.max(1, ...rows.map((r) => r[1]));
  return (
    <section className="break-inside-avoid">
      <h3 className="mb-2 font-bold">{title}</h3>
      <table className="w-full text-sm">
        <tbody>
          {rows.map(([k, n]) => (
            <tr key={k}>
              <td className="w-40 py-0.5 pr-2">{labels?.[k] ?? k}</td>
              <td className="py-0.5">
                <span
                  className="inline-block h-3 rounded-sm bg-tvk-red align-middle print:bg-black"
                  style={{ width: `${(n / max) * 100}%`, minWidth: 4 }}
                />
              </td>
              <td className="w-10 py-0.5 text-right font-mono">{n}</td>
            </tr>
          ))}
          {!rows.length && (
            <tr>
              <td className="py-2 text-charcoal">No tickets.</td>
            </tr>
          )}
        </tbody>
      </table>
    </section>
  );
}

export function ReportView({ s }: { s: S }) {
  const cards = [
    ["Tickets received", s.total],
    ["Resolved", s.resolved],
    ["Overdue now", s.overdue],
    ["Median days to resolve", s.medianDays ?? "–"],
    ["Average rating", s.avgRating != null ? `${s.avgRating} / 5` : "–"],
  ] as const;
  return (
    <div className="space-y-6">
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {cards.map(([l, v]) => (
          <div key={l} className="rounded-card border border-border bg-white p-3">
            <dt className="text-xs font-semibold text-charcoal">{l}</dt>
            <dd className="text-2xl font-bold">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="grid gap-6 md:grid-cols-3">
        <Bars title="By status" rows={s.byStatus} labels={statusText} />
        <Bars title="By category" rows={s.byCategory} />
        <Bars title="By area" rows={s.byArea} />
      </div>
    </div>
  );
}

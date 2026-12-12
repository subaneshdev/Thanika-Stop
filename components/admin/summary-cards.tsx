export type WeeklySummary = {
  received: number;
  resolved: number;
  overdue: number;
  open: number;
  avg_rating: number | null;
};

export function SummaryCards({ s }: { s: WeeklySummary | null }) {
  const items = [
    { label: "Received (7 days)", value: s?.received ?? "–" },
    { label: "Resolved (7 days)", value: s?.resolved ?? "–" },
    { label: "Open now", value: s?.open ?? "–" },
    { label: "Overdue now", value: s?.overdue ?? "–", alert: (s?.overdue ?? 0) > 0 },
    { label: "Avg. rating (30 days)", value: s?.avg_rating != null ? `${s.avg_rating} / 5` : "–" },
  ];
  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {items.map((it) => (
        <div
          key={it.label}
          className={`rounded-card bg-white p-4 shadow-sm ${it.alert ? "ring-2 ring-tvk-red" : ""}`}
        >
          <dt className="text-xs font-semibold text-charcoal">{it.label}</dt>
          <dd className={`mt-1 text-2xl font-bold ${it.alert ? "text-tvk-red" : "text-ink"}`}>
            {it.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

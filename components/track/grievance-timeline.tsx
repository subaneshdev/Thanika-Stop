import { CheckCircle2, Circle } from "lucide-react";
import { StatusChip, statusLabels } from "@/components/ui/status-chip";
import type { GrievanceStatus } from "@/lib/categories";
import { cn } from "@/lib/utils";

export type TimelineItem = {
  id: number | string;
  status: string | null;
  note_ta: string | null;
  note_en: string | null;
  staff_first_name: string | null;
  created_at: string;
};

export function GrievanceTimeline({
  items,
  locale,
  officeLabel,
}: {
  items: TimelineItem[];
  locale: string;
  officeLabel: string;
}) {
  const en = locale === "en";
  const fmt = new Intl.DateTimeFormat(en ? "en-IN" : "ta-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });
  return (
    <ol className="relative space-y-6 border-l-[3px] border-dotted border-tvk-red pl-6">
      {items.map((u, i) => {
        const last = i === items.length - 1;
        const note = en ? u.note_en || u.note_ta : u.note_ta || u.note_en;
        return (
          <li key={u.id} className="relative">
            <span
              className={cn(
                "absolute top-0.5 -left-[37px] flex size-6 items-center justify-center rounded-full border-[3px] border-ink",
                last ? "bg-tvk-yellow" : "bg-white",
              )}
              aria-hidden
            >
              {last ? <Circle className="size-2 fill-ink" /> : <CheckCircle2 className="size-3" />}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {u.status ? (
                <StatusChip status={u.status as GrievanceStatus} locale={locale} />
              ) : null}
              <time dateTime={u.created_at} className="text-sm text-muted-foreground">
                {fmt.format(new Date(u.created_at))}
              </time>
            </div>
            {note ? <p className="mt-2 leading-relaxed">{note}</p> : null}
            <p className="mt-1 text-sm text-muted-foreground">
              — {u.staff_first_name ?? officeLabel}
            </p>
            {u.status ? (
              <span className="sr-only">
                {statusLabels[u.status as GrievanceStatus]?.[en ? "en" : "ta"]}
              </span>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}

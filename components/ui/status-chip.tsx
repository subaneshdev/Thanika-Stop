import { cn } from "@/lib/utils";
import type { GrievanceStatus } from "@/lib/categories";

const styles: Record<GrievanceStatus, string> = {
  received: "bg-[#ecebe8] text-charcoal border-silver",
  assigned: "bg-tvk-yellow text-ink border-tvk-yellow",
  in_progress: "bg-tvk-red text-white border-tvk-red",
  resolved: "bg-leaf-green text-white border-leaf-green",
  closed: "bg-charcoal text-white border-charcoal",
  rejected: "bg-transparent text-tvk-maroon border-tvk-maroon",
};

export const statusLabels: Record<GrievanceStatus, { ta: string; en: string }> = {
  received: { ta: "பெறப்பட்டது", en: "Received" },
  assigned: { ta: "ஒதுக்கப்பட்டது", en: "Assigned" },
  in_progress: { ta: "நடவடிக்கையில்", en: "In progress" },
  resolved: { ta: "தீர்க்கப்பட்டது", en: "Resolved" },
  closed: { ta: "மூடப்பட்டது", en: "Closed" },
  rejected: { ta: "நிராகரிக்கப்பட்டது", en: "Rejected" },
};

export function StatusChip({
  status,
  locale,
  className,
}: {
  status: GrievanceStatus;
  locale: string;
  className?: string;
}) {
  const label = statusLabels[status][locale === "en" ? "en" : "ta"];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1 text-sm font-semibold whitespace-nowrap",
        styles[status],
        className,
      )}
    >
      <span aria-hidden className="size-2 rounded-full bg-current opacity-80" />
      {label}
    </span>
  );
}

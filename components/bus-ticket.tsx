import { forwardRef } from "react";
import { Stamp600099 } from "@/components/kolathur-vectors";
import { cn } from "@/lib/utils";

export type BusTicketProps = {
  ticketNo: string;
  /** ISO timestamp; shown in IST. */
  issuedAt: string;
  category: string;
  area: string;
  locale: string;
  className?: string;
};

/** MTC-style bus ticket stub: perforated edge, maroon header, yellow band, mono type, 600099 stamp. */
export const BusTicket = forwardRef<HTMLDivElement, BusTicketProps>(function BusTicket(
  { ticketNo, issuedAt, category, area, locale, className },
  ref,
) {
  const en = locale === "en";
  const when = new Intl.DateTimeFormat(en ? "en-IN" : "ta-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(issuedAt));

  return (
    <div
      ref={ref}
      className={cn(
        "relative w-full max-w-[340px] overflow-hidden bg-[#fffdf6] font-mono text-ink shadow-warm",
        className,
      )}
      style={{
        WebkitMaskImage:
          "radial-gradient(circle at 0 7px, transparent 5px, #000 5.5px), radial-gradient(circle at 100% 7px, transparent 5px, #000 5.5px)",
        WebkitMaskSize: "51% 14px",
        WebkitMaskPosition: "left top, right top",
        WebkitMaskRepeat: "repeat-y",
        maskImage:
          "radial-gradient(circle at 0 7px, transparent 5px, #000 5.5px), radial-gradient(circle at 100% 7px, transparent 5px, #000 5.5px)",
        maskSize: "51% 14px",
        maskPosition: "left top, right top",
        maskRepeat: "repeat-y",
      }}
    >
      <div className="bg-tvk-maroon px-5 pt-4 pb-3 text-center text-white">
        <p
          className="font-tamil text-xl font-semibold"
          style={{ fontFamily: "var(--font-display-ta)" }}
        >
          கொளத்தூர் குரல்
        </p>
        <p className="text-[11px] tracking-[0.2em] opacity-90">KOLATHUR KURAL · 600099</p>
      </div>
      <div className="flex items-center justify-between bg-tvk-yellow px-5 py-1.5 text-sm font-bold">
        <span>ROUTE 46</span>
        <span>{en ? "GRIEVANCE" : "புகார்"}</span>
      </div>
      <div className="relative space-y-3 px-5 py-4 text-sm">
        <div>
          <p className="text-[11px] tracking-widest text-muted-foreground uppercase">
            {en ? "Ticket no." : "டிக்கெட் எண்"}
          </p>
          <p className="text-2xl font-bold tracking-wide text-tvk-red-deep">{ticketNo}</p>
        </div>
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5">
          <dt className="text-muted-foreground">{en ? "Issued" : "நேரம்"}</dt>
          <dd className="font-semibold">{when} IST</dd>
          <dt className="text-muted-foreground">{en ? "Category" : "வகை"}</dt>
          <dd className="font-sans font-semibold">{category}</dd>
          <dt className="text-muted-foreground">{en ? "Area" : "பகுதி"}</dt>
          <dd className="font-sans font-semibold">{area}</dd>
        </dl>
        <div className="border-t-2 border-dashed border-ink/30 pt-3 font-sans text-sm font-semibold">
          {en ? "Route:" : "வழி:"} <span className="text-charcoal">பெறப்பட்டது</span>{" "}
          <span aria-hidden className="text-tvk-red">
            ➜
          </span>{" "}
          <span className="text-leaf-green">தீர்வு</span>
        </div>
        <Stamp600099 className="absolute right-3 bottom-3 h-20 w-20 opacity-80" />
      </div>
    </div>
  );
});

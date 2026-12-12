"use client";

import { Phone, Star } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { TurnstileField } from "@/components/turnstile";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { StatusChip } from "@/components/ui/status-chip";
import { Link } from "@/i18n/navigation";
import {
  rateGrievance,
  reopenGrievance,
  trackGrievance,
  type TrackedGrievance,
} from "@/lib/actions/track";
import { cn } from "@/lib/utils";
import { GrievanceTimeline } from "./grievance-timeline";

export function TrackView({
  initialTicket,
  officePhone,
}: {
  initialTicket?: string;
  officePhone: string | null;
}) {
  const t = useTranslations("track");
  const tf = useTranslations("form");
  const te = useTranslations("errors");
  const tc = useTranslations("common");
  const locale = useLocale();
  const en = locale === "en";
  const [ticketNo, setTicketNo] = useState(initialTicket ?? "");
  const [mobile, setMobile] = useState("");
  const [token, setToken] = useState<string>();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [g, setG] = useState<TrackedGrievance | null>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (g) resultRef.current?.focus();
  }, [g?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  async function find(e?: React.FormEvent, refresh = false) {
    e?.preventDefault();
    setError(null);
    setLoading(true);
    const res = await trackGrievance({ ticketNo, mobile, turnstileToken: token, refresh });
    setLoading(false);
    if (res.ok) setG(res.grievance);
    else setError(res.error);
  }

  if (!g) {
    return (
      <Card className="mx-auto max-w-xl">
        <form method="post" onSubmit={find} className="space-y-5" noValidate>
          <Field id="ticket" label={t("ticket")}>
            <Input
              value={ticketNo}
              onChange={(e) => setTicketNo(e.target.value.toUpperCase())}
              placeholder="KLT-2026-000123"
              autoCapitalize="characters"
              className="font-mono"
              required
            />
          </Field>
          <Field id="track-mobile" label={tf("mobile")}>
            <Input
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="98XXXXXXXX"
              required
            />
          </Field>
          <TurnstileField onToken={setToken} />
          {error ? (
            <p role="alert" className="rounded-input bg-tvk-red p-3 font-semibold text-white">
              {te(error as never)}
            </p>
          ) : null}
          <Button type="submit" className="pressable w-full" disabled={loading}>
            {loading ? tc("loading") : t("find")}
          </Button>
        </form>
      </Card>
    );
  }

  const fmtDate = (s: string) =>
    new Intl.DateTimeFormat(en ? "en-IN" : "ta-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "medium",
    }).format(new Date(s));

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
      <div className="space-y-8">
        <div className="space-y-3">
          <p className="font-mono text-lg font-bold text-tvk-red-deep">{g.ticket_no}</p>
          <h2 ref={resultRef} tabIndex={-1} className="text-2xl font-semibold outline-none">
            {g.title}
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            <StatusChip status={g.status} locale={locale} />
            <span className="text-sm text-muted-foreground">
              {t("category")}: {en ? g.category.name_en : g.category.name_ta} · {t("area")}:{" "}
              {en ? g.area.name_en : g.area.name_ta} · {t("filed")}: {fmtDate(g.created_at)}
            </span>
          </div>
          {g.due_at && !["resolved", "closed", "rejected"].includes(g.status) ? (
            <p className="text-sm font-semibold">
              {tc("dueBy")}: {fmtDate(g.due_at)}
            </p>
          ) : null}
        </div>

        <section aria-labelledby="timeline-h" className="space-y-4">
          <h3 id="timeline-h" className="text-xl font-semibold">
            {t("timeline")}
          </h3>
          <GrievanceTimeline items={g.timeline} locale={locale} officeLabel={t("office")} />
        </section>

        {g.photo_urls.length ? (
          <section aria-labelledby="fix-h" className="space-y-3">
            <h3 id="fix-h" className="text-xl font-semibold">
              {t("photosOfFix")}
            </h3>
            <div className="flex flex-wrap gap-3">
              {g.photo_urls.map((u, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={u}
                  src={u}
                  alt={`${t("photosOfFix")} ${i + 1}`}
                  className="h-40 rounded-card object-cover"
                />
              ))}
            </div>
          </section>
        ) : null}
      </div>

      <div className="space-y-5">
        {g.status === "resolved" ? (
          <RateCard
            g={g}
            ticketNo={g.ticket_no}
            mobile={mobile}
            onDone={() => find(undefined, true)}
          />
        ) : null}
        {g.can_reopen ? (
          <ReopenCard
            g={g}
            ticketNo={g.ticket_no}
            mobile={mobile}
            onDone={() => find(undefined, true)}
          />
        ) : null}
        <Card className="space-y-3">
          {officePhone ? (
            <Button asChild variant="outline" className="w-full">
              <a href={`tel:${officePhone}`}>
                <Phone aria-hidden />
                {tc("callOffice")}
              </a>
            </Button>
          ) : (
            <Button asChild variant="outline" className="w-full">
              <Link href="/contact">
                <Phone aria-hidden />
                {tc("callOffice")}
              </Link>
            </Button>
          )}
          <Button
            variant="ghost"
            className="w-full"
            onClick={() => {
              setG(null);
              setTicketNo("");
            }}
          >
            {t("another")}
          </Button>
        </Card>
      </div>
    </div>
  );
}

function RateCard({
  g,
  ticketNo,
  mobile,
  onDone,
}: {
  g: TrackedGrievance;
  ticketNo: string;
  mobile: string;
  onDone: () => void;
}) {
  const t = useTranslations("track");
  const te = useTranslations("errors");
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!g.can_rate) {
    return (
      <Card>
        <p className="font-semibold">{t("rated")}</p>
        {g.rating ? (
          <p className="text-muted-foreground">{t("yourRating", { n: g.rating })}</p>
        ) : null}
      </Card>
    );
  }
  return (
    <Card className="space-y-4">
      <fieldset>
        <legend className="mb-2 text-lg font-semibold">{t("rateTitle")}</legend>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <label
              key={n}
              className="cursor-pointer rounded-md has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-tvk-yellow"
            >
              <input
                type="radio"
                name="rating"
                value={n}
                className="sr-only"
                onChange={() => setRating(n)}
              />
              <Star
                aria-hidden
                className={cn(
                  "size-10",
                  n <= rating ? "fill-tvk-yellow stroke-ink" : "stroke-silver",
                )}
              />
              <span className="sr-only">{t("rateStar", { n })}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <Field id="feedback" label={t("feedback")} optional>
        <Textarea
          maxLength={1000}
          rows={3}
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
        />
      </Field>
      {error ? (
        <p role="alert" className="text-sm font-semibold text-tvk-red-deep">
          {te(error as never)}
        </p>
      ) : null}
      <Button
        disabled={!rating || busy}
        onClick={async () => {
          setBusy(true);
          const r = await rateGrievance({ ticketNo, mobile, grievanceId: g.id, rating, feedback });
          setBusy(false);
          if (r.ok) onDone();
          else setError(r.error);
        }}
      >
        {t("sendRating")}
      </Button>
    </Card>
  );
}

function ReopenCard({
  g,
  ticketNo,
  mobile,
  onDone,
}: {
  g: TrackedGrievance;
  ticketNo: string;
  mobile: string;
  onDone: () => void;
}) {
  const t = useTranslations("track");
  const te = useTranslations("errors");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <Card className="space-y-3">
      <h3 className="text-lg font-semibold">{t("reopenTitle")}</h3>
      <p className="text-sm text-muted-foreground">{t("reopenHint")}</p>
      <Field
        id="reopen-reason"
        label={t("reopenReason")}
        error={error ? te(error as never) : undefined}
      >
        <Textarea
          maxLength={300}
          rows={3}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
      </Field>
      <Button
        variant="outline"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          const r = await reopenGrievance({ ticketNo, mobile, grievanceId: g.id, reason });
          setBusy(false);
          if (r.ok) onDone();
          else setError(r.error);
        }}
      >
        {t("reopen")}
      </Button>
    </Card>
  );
}

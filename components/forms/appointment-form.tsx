"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { TurnstileField } from "@/components/turnstile";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { requestAppointment } from "@/lib/actions/forms";

export function AppointmentForm() {
  const t = useTranslations("pages");
  const tf = useTranslations("form");
  const te = useTranslations("errors");
  const tc = useTranslations("common");
  const [v, setV] = useState({ fullName: "", mobile: "", purpose: "", preferredDate: "" });
  const [token, setToken] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const today = new Date().toISOString().slice(0, 10);

  if (done)
    return (
      <Card role="status" className="text-lg font-semibold">
        {t("meetDone")}
      </Card>
    );
  return (
    <Card>
      <form
        method="post"
        className="space-y-5"
        noValidate
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError(null);
          const r = await requestAppointment({ ...v, turnstileToken: token });
          setBusy(false);
          if (r.ok) setDone(true);
          else setError(r.error);
        }}
      >
        <h2 className="text-2xl font-semibold">{t("meet")}</h2>
        <Field id="ap-name" label={tf("name")}>
          <Input
            value={v.fullName}
            onChange={(e) => setV({ ...v, fullName: e.target.value })}
            autoComplete="name"
          />
        </Field>
        <Field id="ap-mobile" label={tf("mobile")}>
          <Input
            type="tel"
            inputMode="numeric"
            value={v.mobile}
            onChange={(e) => setV({ ...v, mobile: e.target.value })}
            placeholder="98XXXXXXXX"
          />
        </Field>
        <Field id="ap-purpose" label={t("purpose")}>
          <Textarea
            value={v.purpose}
            onChange={(e) => setV({ ...v, purpose: e.target.value })}
            maxLength={1000}
            rows={4}
          />
        </Field>
        <Field id="ap-date" label={t("preferredDate")} optional optionalLabel={tc("optional")}>
          <Input
            type="date"
            min={today}
            value={v.preferredDate}
            onChange={(e) => setV({ ...v, preferredDate: e.target.value })}
          />
        </Field>
        <TurnstileField onToken={setToken} />
        {error ? (
          <p role="alert" className="font-semibold text-tvk-red-deep">
            {te(error as never)}
          </p>
        ) : null}
        <Button type="submit" className="pressable" disabled={busy}>
          {busy ? tc("sending") : t("meetSubmit")}
        </Button>
      </form>
    </Card>
  );
}

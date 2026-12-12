"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { TurnstileField } from "@/components/turnstile";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input, NativeSelect, Textarea } from "@/components/ui/input";
import { submitDataRequest } from "@/lib/actions/forms";

export function DataRequestForm() {
  const t = useTranslations("pages");
  const tf = useTranslations("form");
  const te = useTranslations("errors");
  const tc = useTranslations("common");
  const [mobile, setMobile] = useState("");
  const [type, setType] = useState<"access" | "correction" | "deletion">("deletion");
  const [details, setDetails] = useState("");
  const [token, setToken] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  if (done)
    return (
      <Card role="status" className="text-lg font-semibold">
        {t("requestDone")}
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
          const r = await submitDataRequest({
            mobile,
            requestType: type,
            details,
            turnstileToken: token,
          });
          setBusy(false);
          if (r.ok) setDone(true);
          else setError(r.error);
        }}
      >
        <Field id="dr-mobile" label={tf("mobile")}>
          <Input
            type="tel"
            inputMode="numeric"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            placeholder="98XXXXXXXX"
          />
        </Field>
        <Field id="dr-type" label={t("requestType")}>
          <NativeSelect value={type} onChange={(e) => setType(e.target.value as typeof type)}>
            <option value="access">{t("rt_access")}</option>
            <option value="correction">{t("rt_correction")}</option>
            <option value="deletion">{t("rt_deletion")}</option>
          </NativeSelect>
        </Field>
        <Field id="dr-details" label={t("details")} optional optionalLabel={tc("optional")}>
          <Textarea
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            maxLength={2000}
            rows={3}
          />
        </Field>
        <TurnstileField onToken={setToken} />
        {error ? (
          <p role="alert" className="font-semibold text-tvk-red-deep">
            {te(error as never)}
          </p>
        ) : null}
        <Button type="submit" disabled={busy}>
          {busy ? tc("sending") : t("requestSubmit")}
        </Button>
      </form>
    </Card>
  );
}

"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { TurnstileField } from "@/components/turnstile";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Checkbox, Input, NativeSelect } from "@/components/ui/input";
import { submitVolunteer } from "@/lib/actions/forms";

const SKILLS = ["field", "social", "legal", "medical", "teaching", "translation"] as const;

export function VolunteerForm({
  areas,
  locale,
}: {
  areas: { id: number; name_ta: string; name_en: string }[];
  locale: string;
}) {
  const t = useTranslations("pages");
  const tf = useTranslations("form");
  const te = useTranslations("errors");
  const tc = useTranslations("common");
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [area, setArea] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [availability, setAvailability] = useState("");
  const [consent, setConsent] = useState(false);
  const [token, setToken] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  if (done)
    return (
      <Card role="status" className="text-lg font-semibold">
        {t("volDone")}
      </Card>
    );

  return (
    <Card>
      <form
        method="post"
        className="space-y-6"
        noValidate
        onSubmit={async (e) => {
          e.preventDefault();
          setError(null);
          if (!consent) return setError("consent");
          setBusy(true);
          const r = await submitVolunteer({
            fullName: name,
            mobile,
            areaId: area ? Number(area) : null,
            skills: skills as (typeof SKILLS)[number][],
            availability,
            consent: true,
            turnstileToken: token,
          });
          setBusy(false);
          if (r.ok) setDone(true);
          else setError(r.error);
        }}
      >
        <Field id="v-name" label={tf("name")}>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            maxLength={120}
          />
        </Field>
        <Field id="v-mobile" label={tf("mobile")}>
          <Input
            type="tel"
            inputMode="numeric"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            placeholder="98XXXXXXXX"
          />
        </Field>
        <Field id="v-area" label={tf("area")} optional optionalLabel={tc("optional")}>
          <NativeSelect value={area} onChange={(e) => setArea(e.target.value)}>
            <option value="">—</option>
            {areas.map((a) => (
              <option key={a.id} value={a.id}>
                {locale === "en" ? a.name_en : `${a.name_ta} · ${a.name_en}`}
              </option>
            ))}
          </NativeSelect>
        </Field>
        <fieldset>
          <legend className="mb-2 font-semibold">{t("skills")}</legend>
          <div className="flex flex-wrap gap-2">
            {SKILLS.map((s) => {
              const on = skills.includes(s);
              return (
                <label
                  key={s}
                  className={`inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full border-2 px-4 font-semibold has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-tvk-yellow ${on ? "border-ink bg-yellow-soft" : "border-input bg-white"}`}
                >
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={on}
                    onChange={() => setSkills(on ? skills.filter((x) => x !== s) : [...skills, s])}
                  />
                  {on ? "✓ " : ""}
                  {t(`skill_${s}`)}
                </label>
              );
            })}
          </div>
        </fieldset>
        <Field
          id="v-avail"
          label={t("availability")}
          hint={t("availabilityHint")}
          optional
          optionalLabel={tc("optional")}
        >
          <Input
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            maxLength={300}
          />
        </Field>
        <label className="flex items-start gap-3">
          <Checkbox checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          <span>{t("volConsent")}</span>
        </label>
        <TurnstileField onToken={setToken} />
        {error ? (
          <p role="alert" className="font-semibold text-tvk-red-deep">
            {te(error as never)}
          </p>
        ) : null}
        <Button type="submit" className="pressable" disabled={busy}>
          {busy ? tc("sending") : t("volSubmit")}
        </Button>
      </form>
    </Card>
  );
}

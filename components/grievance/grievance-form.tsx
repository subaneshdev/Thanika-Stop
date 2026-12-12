"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, ArrowLeft, ArrowRight, Phone } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { CategoryIcon, RainDrops } from "@/components/kolathur-vectors";
import { TurnstileField } from "@/components/turnstile";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Checkbox, Input, Textarea } from "@/components/ui/input";
import { Link } from "@/i18n/navigation";
import { submitGrievance } from "@/lib/actions/grievance";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import {
  grievanceSchema,
  step1Schema,
  step2Schema,
  type GrievanceInput,
} from "@/lib/validation/grievance";
import { AreaCombobox, type AreaOption } from "./area-combobox";
import { FormGuide, type GuideStep } from "./form-guide";
import { LocationPicker } from "./location-picker";
import { PhotoPicker, type PickedPhoto } from "./photo-picker";
import { RouteProgress } from "./route-progress";
import { SuccessTicket } from "./success-ticket";
import { VoiceRecorder } from "./voice-recorder";

type CategoryOption = { id: number; slug: string; name_ta: string; name_en: string };
type Helpline = { label_ta: string; label_en: string; phone: string };

const DRAFT_KEY = "thanika-stop:grievance-draft";
const STEP_FIELDS: (keyof GrievanceInput)[][] = [
  Object.keys(step1Schema.shape) as (keyof GrievanceInput)[],
  Object.keys(step2Schema.shape) as (keyof GrievanceInput)[],
];

function readDraft(): Partial<GrievanceInput> | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    return raw ? (JSON.parse(raw) as Partial<GrievanceInput>) : null;
  } catch {
    return null;
  }
}
function writeDraft(v: Partial<GrievanceInput>) {
  try {
    const { consent: _c, ...rest } = v;
    localStorage.setItem(DRAFT_KEY, JSON.stringify(rest));
  } catch {
    /* storage unavailable */
  }
}
function clearDraft() {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    /* storage unavailable */
  }
}

export function GrievanceForm({
  categories,
  areas,
  helplines,
  initialCategory,
  mapCenter,
  guide,
  maintenance,
  monsoon,
  electionMode,
  connected,
}: {
  categories: CategoryOption[];
  areas: AreaOption[];
  helplines: Helpline[];
  initialCategory?: string;
  mapCenter: { lat: number; lng: number } | null;
  guide: GuideStep[];
  maintenance: boolean;
  monsoon: boolean;
  electionMode: boolean;
  connected: boolean;
}) {
  const t = useTranslations("form");
  const te = useTranslations("errors");
  const tc = useTranslations("common");
  const locale = useLocale();
  const en = locale === "en";
  const [step, setStep] = useState(0);
  const [photos, setPhotos] = useState<PickedPhoto[]>([]);
  const [voice, setVoice] = useState<Blob | null>(null);
  const [turnstileToken, setTurnstileToken] = useState<string>();
  const [submitting, setSubmitting] = useState<false | "submit" | "upload">(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [uploadWarning, setUploadWarning] = useState(false);
  const [restored, setRestored] = useState(false);
  const [done, setDone] = useState<{ ticketNo: string; createdAt: string } | null>(null);
  const stepHeading = useRef<HTMLHeadingElement>(null);

  const orderedCategories = useMemo(() => {
    if (!monsoon) return categories;
    const w = categories.find((c) => c.slug === "waterlogging");
    return w ? [w, ...categories.filter((c) => c !== w)] : categories;
  }, [categories, monsoon]);

  const preselected = categories.find((c) => c.slug === initialCategory)?.id;
  const form = useForm<GrievanceInput>({
    resolver: zodResolver(grievanceSchema),
    mode: "onTouched",
    defaultValues: {
      categoryId: preselected,
      title: "",
      description: "",
      urgency: "normal",
      street: "",
      landmark: "",
      lat: null,
      lng: null,
      fullName: "",
      mobile: "",
      consent: false as unknown as true,
    },
  });
  const { register, control, handleSubmit, trigger, formState, setValue, reset } = form;
  const errors = formState.errors;
  const values = useWatch({ control });

  // Restore draft once, then autosave
  useEffect(() => {
    const d = readDraft();
    if (d && (d.title || d.description || d.street)) {
      reset({ ...form.getValues(), ...d, categoryId: preselected ?? d.categoryId });
      setRestored(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (done) return;
    const id = setTimeout(() => writeDraft(values as Partial<GrievanceInput>), 400);
    return () => clearTimeout(id);
  }, [values, done]);

  useEffect(() => {
    stepHeading.current?.focus();
  }, [step]);

  const err = (k: keyof GrievanceInput) => {
    const m = errors[k]?.message;
    return m ? te(m as never) : undefined;
  };

  async function next() {
    const ok = await trigger(STEP_FIELDS[step]);
    if (ok) setStep((s) => Math.min(s + 1, 2));
  }

  async function onSubmit(v: GrievanceInput) {
    setServerError(null);
    setSubmitting("submit");
    try {
      const supabase = createClient();
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        const { error } = await supabase.auth.signInAnonymously();
        if (error) throw new Error("not_authenticated");
      }
      const res = await submitGrievance({
        ...v,
        lang: en ? "en" : "ta",
        turnstileToken,
      });
      if (!res.ok) {
        setServerError(res.error);
        setSubmitting(false);
        return;
      }

      // Upload photos and voice note into the citizen's own folder, then attach them.
      if (photos.length || voice) {
        setSubmitting("upload");
        const {
          data: { user },
        } = await supabase.auth.getUser();
        let failed = false;
        const files: { blob: Blob; kind: "citizen_photo" | "citizen_voice"; ext: string }[] = [
          ...photos.map((p) => ({ blob: p.blob, kind: "citizen_photo" as const, ext: "jpg" })),
          ...(voice
            ? [
                {
                  blob: voice,
                  kind: "citizen_voice" as const,
                  ext: voice.type.includes("mp4") ? "m4a" : "webm",
                },
              ]
            : []),
        ];
        for (const f of files) {
          const path = `${user?.id}/${res.id}/${crypto.randomUUID()}.${f.ext}`;
          const up = await supabase.storage
            .from("grievance-media")
            .upload(path, f.blob, { contentType: f.blob.type || undefined, upsert: false });
          if (up.error) {
            failed = true;
            continue;
          }
          const at = await supabase.rpc("attach_citizen_media", {
            p_grievance_id: res.id,
            p_kind: f.kind,
            p_path: path,
          });
          if (at.error) failed = true;
        }
        setUploadWarning(failed);
      }

      clearDraft();
      photos.forEach((p) => URL.revokeObjectURL(p.url));
      setDone({ ticketNo: res.ticketNo, createdAt: res.createdAt });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      setServerError(
        e instanceof Error && e.message === "not_authenticated" ? e.message : "generic",
      );
    } finally {
      setSubmitting(false);
    }
  }

  const selectedCategory = categories.find((c) => c.id === values.categoryId);
  const selectedArea = areas.find((a) => a.id === values.areaId);

  if (done) {
    return (
      <div className="space-y-6">
        {uploadWarning ? (
          <p role="status" className="rounded-card bg-yellow-soft p-4 font-semibold">
            {t("uploadFailed")}
          </p>
        ) : null}
        <SuccessTicket
          ticketNo={done.ticketNo}
          createdAt={done.createdAt}
          category={
            selectedCategory ? (en ? selectedCategory.name_en : selectedCategory.name_ta) : ""
          }
          area={selectedArea ? (en ? selectedArea.name_en : selectedArea.name_ta) : ""}
          message={guide[3]?.message ?? ""}
          electionMode={electionMode}
          onAnother={() => {
            reset();
            setPhotos([]);
            setVoice(null);
            setDone(null);
            setStep(0);
          }}
        />
      </div>
    );
  }

  const stepTitles = [t("step1Title"), t("step2Title"), t("step3Title")];
  const disabled = maintenance || !connected;

  return (
    <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
      <FormGuide steps={guide} current={step} electionMode={electionMode} />

      <div className="min-w-0 space-y-8">
        <RouteProgress
          steps={[t("stepWhat"), t("stepWhere"), t("stepWho")]}
          current={step}
          label={t("stepOf", { n: step + 1 })}
        />

        {maintenance ? (
          <p
            role="status"
            className="rounded-card border-2 border-tvk-maroon bg-white p-4 font-semibold text-tvk-maroon"
          >
            {t("maintenance")}
          </p>
        ) : null}
        {!connected ? (
          <p role="status" className="rounded-card bg-yellow-soft p-4 font-semibold">
            {t("noSupabase")}
          </p>
        ) : null}
        {restored ? (
          <p role="status" className="rounded-card bg-sky-haze p-3 text-sm">
            {t("draftRestored")}
          </p>
        ) : null}

        <form method="post" onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-8">
          <h2
            ref={stepHeading}
            tabIndex={-1}
            className="font-display text-[clamp(28px,4.5vw,44px)] text-ink outline-none"
          >
            <span className="mr-3 font-mono text-base text-tvk-red-deep">
              {t("stepOf", { n: step + 1 })}
            </span>
            <br />
            {stepTitles[step]}
          </h2>

          {/* STEP 1 · What */}
          <div hidden={step !== 0} className="space-y-6">
            <fieldset aria-describedby={errors.categoryId ? "category-error" : "category-hint"}>
              <legend className="text-base font-semibold">{t("category")}</legend>
              <p id="category-hint" className="mb-3 text-sm text-muted-foreground">
                {t("categoryHint")}
              </p>
              <Controller
                control={control}
                name="categoryId"
                render={({ field }) => (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                    {orderedCategories.map((c) => {
                      const checked = field.value === c.id;
                      return (
                        <label
                          key={c.id}
                          className={cn(
                            "relative flex min-h-24 cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-card border-2 bg-white p-3 text-center transition-[transform,border-color] hover:-rotate-1 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-tvk-yellow",
                            checked ? "border-tvk-red bg-yellow-soft" : "border-border",
                          )}
                        >
                          {c.slug === "waterlogging" ? <RainDrops density={10} /> : null}
                          <input
                            type="radio"
                            name={field.name}
                            value={c.id}
                            checked={checked}
                            onChange={() => field.onChange(c.id)}
                            onBlur={field.onBlur}
                            className="sr-only"
                          />
                          <CategoryIcon slug={c.slug} className="relative h-10 w-10" />
                          <span className="relative text-sm leading-tight font-semibold">
                            {en ? c.name_en : c.name_ta}
                          </span>
                          {!en ? (
                            <span className="relative text-xs text-muted-foreground">
                              {c.name_en}
                            </span>
                          ) : null}
                        </label>
                      );
                    })}
                  </div>
                )}
              />
              {errors.categoryId ? (
                <p
                  id="category-error"
                  role="alert"
                  className="mt-2 text-sm font-semibold text-tvk-red-deep"
                >
                  {err("categoryId")}
                </p>
              ) : null}
            </fieldset>

            <Field id="title" label={t("titleLabel")} hint={t("titleHint")} error={err("title")}>
              <Input maxLength={120} {...register("title")} />
            </Field>
            <Field
              id="description"
              label={t("description")}
              hint={t("descriptionHint")}
              error={err("description")}
            >
              <Textarea maxLength={2000} rows={5} {...register("description")} />
            </Field>
            <VoiceRecorder value={voice} onChange={setVoice} />
            <PhotoPicker photos={photos} onChange={setPhotos} />

            <fieldset>
              <legend className="mb-2 text-base font-semibold">{t("urgency")}</legend>
              <div className="flex flex-wrap gap-2">
                {(["normal", "high", "emergency"] as const).map((u) => (
                  <label
                    key={u}
                    className={cn(
                      "inline-flex min-h-12 cursor-pointer items-center rounded-full border-2 px-5 font-semibold has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-tvk-yellow",
                      values.urgency === u
                        ? u === "emergency"
                          ? "border-tvk-red bg-tvk-red text-white"
                          : "border-ink bg-ink text-white"
                        : "border-input bg-white",
                    )}
                  >
                    <input type="radio" value={u} {...register("urgency")} className="sr-only" />
                    {t(
                      u === "normal"
                        ? "urgencyNormal"
                        : u === "high"
                          ? "urgencyHigh"
                          : "urgencyEmergency",
                    )}
                  </label>
                ))}
              </div>
            </fieldset>

            {values.urgency === "emergency" ? (
              <div role="alert" className="space-y-3 rounded-card bg-tvk-red p-5 text-white">
                <p className="flex items-center gap-2 text-lg font-bold">
                  <AlertTriangle aria-hidden /> {t("emergencyTitle")}
                </p>
                <p>{t("emergencyBody")}</p>
                {helplines.length ? (
                  <ul className="flex flex-wrap gap-2">
                    {helplines.map((h) => (
                      <li key={h.phone}>
                        <a
                          href={`tel:${h.phone}`}
                          className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-4 font-bold text-tvk-red-deep"
                        >
                          <Phone aria-hidden className="size-4" />
                          {en ? h.label_en : h.label_ta} · {h.phone}
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="rounded-input bg-white/15 p-3 text-sm">{t("helplinesPending")}</p>
                )}
              </div>
            ) : null}
          </div>

          {/* STEP 2 · Where */}
          <div hidden={step !== 1} className="space-y-6">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="areaId" className="text-base font-semibold">
                {t("area")}
              </label>
              <p id="areaId-hint" className="text-sm text-muted-foreground">
                {t("areaHint")}
              </p>
              <Controller
                control={control}
                name="areaId"
                render={({ field }) => (
                  <AreaCombobox
                    id="areaId"
                    areas={areas}
                    value={field.value}
                    onChange={(id) => {
                      field.onChange(id);
                      void trigger("areaId");
                    }}
                    invalid={!!errors.areaId}
                    describedBy={errors.areaId ? "areaId-hint areaId-error" : "areaId-hint"}
                  />
                )}
              />
              {errors.areaId ? (
                <p
                  id="areaId-error"
                  role="alert"
                  className="text-sm font-semibold text-tvk-red-deep"
                >
                  {err("areaId")}
                </p>
              ) : null}
              <p className="text-xs text-muted-foreground">{t("areasPending")}</p>
            </div>
            <Field id="street" label={t("street")} hint={t("streetHint")} error={err("street")}>
              <Input maxLength={160} autoComplete="address-line1" {...register("street")} />
            </Field>
            <Field
              id="landmark"
              label={t("landmark")}
              hint={t("landmarkHint")}
              error={err("landmark")}
              optional
              optionalLabel={tc("optional")}
            >
              <Input maxLength={160} {...register("landmark")} />
            </Field>
            {step === 1 ? (
              <LocationPicker
                value={
                  values.lat != null && values.lng != null
                    ? { lat: values.lat, lng: values.lng }
                    : null
                }
                onChange={(v) => {
                  setValue("lat", v?.lat ?? null);
                  setValue("lng", v?.lng ?? null);
                }}
                center={
                  selectedArea?.lat != null && selectedArea?.lng != null
                    ? { lat: selectedArea.lat, lng: selectedArea.lng }
                    : mapCenter
                }
              />
            ) : null}
          </div>

          {/* STEP 3 · Who */}
          <div hidden={step !== 2} className="space-y-6">
            <Field id="fullName" label={t("name")} error={err("fullName")}>
              <Input maxLength={120} autoComplete="name" {...register("fullName")} />
            </Field>
            <Field id="mobile" label={t("mobile")} hint={t("mobileHint")} error={err("mobile")}>
              <Input
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                maxLength={14}
                placeholder="98XXXXXXXX"
                {...register("mobile")}
              />
            </Field>
            <div className="space-y-2">
              <label className="flex items-start gap-3 rounded-card border-2 border-border bg-white p-4">
                <Checkbox
                  aria-invalid={errors.consent ? true : undefined}
                  aria-describedby={errors.consent ? "consent-error" : undefined}
                  {...register("consent")}
                />
                <span className="leading-relaxed">{t("consent")}</span>
              </label>
              <Link
                href="/privacy"
                className="inline-block text-sm font-semibold text-lake-blue underline"
              >
                {t("privacyLink")}
              </Link>
              {errors.consent ? (
                <p
                  id="consent-error"
                  role="alert"
                  className="text-sm font-semibold text-tvk-red-deep"
                >
                  {err("consent")}
                </p>
              ) : null}
            </div>
            <TurnstileField onToken={setTurnstileToken} />
            {serverError ? (
              <p role="alert" className="rounded-card bg-tvk-red p-4 font-semibold text-white">
                {te(serverError as never)}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6">
            {step > 0 ? (
              <Button
                key="back"
                type="button"
                variant="outline"
                onClick={() => setStep((s) => s - 1)}
              >
                <ArrowLeft aria-hidden />
                {tc("back")}
              </Button>
            ) : (
              <span />
            )}
            {step < 2 ? (
              <Button key="next" type="button" className="pressable" onClick={next}>
                {tc("next")}
                <ArrowRight aria-hidden />
              </Button>
            ) : (
              <Button
                key="submit"
                type="submit"
                size="lg"
                className="pressable"
                disabled={!!submitting || disabled}
              >
                {submitting === "upload"
                  ? t("uploading")
                  : submitting
                    ? tc("sending")
                    : t("submit")}
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

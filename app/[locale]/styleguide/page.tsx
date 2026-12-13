import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { AiLabel } from "@/components/ai-label";
import { BusTicket } from "@/components/bus-ticket";
import { LanguageToggle } from "@/components/language-toggle";
import { Logo } from "@/components/logo";
import { PhotoPlaceholder } from "@/components/photo-placeholder";
import {
  Auto,
  BuntingDivider,
  Bus,
  BusStopShelter,
  BusStopSign,
  CategoryIcon,
  Egret,
  Fish,
  Gopuram,
  Kolam,
  LakeHorizon,
  RainDrops,
  RouteBoard,
  Stamp600099,
  Streetlight,
  WaterPot,
} from "@/components/kolathur-vectors";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Checkbox, Input, NativeSelect, Textarea } from "@/components/ui/input";
import { StatusChip } from "@/components/ui/status-chip";
import { CATEGORIES, GRIEVANCE_STATUSES } from "@/lib/categories";

export const metadata: Metadata = { robots: { index: false, follow: false } };

const COLORS = [
  ["--tvk-maroon", "#7A0C14"],
  ["--tvk-red", "#C8161D"],
  ["--tvk-red-deep", "#8E0E14"],
  ["--tvk-yellow", "#FFC72C"],
  ["--yellow-soft", "#FFE9A8"],
  ["--ink", "#111111"],
  ["--charcoal", "#2B2B2B"],
  ["--silver", "#9A9A9A"],
  ["--paper", "#F7F4EE"],
  ["--sky-teal", "#8FC3CC"],
  ["--sky-haze", "#E8EEE6"],
  ["--lake-blue", "#2F6F8F"],
  ["--leaf-green", "#3E7D3A"],
] as const;

const VECTORS = [
  ["Fish", Fish],
  ["Egret", Egret],
  ["Bus", Bus],
  ["Gopuram", Gopuram],
  ["Kolam", Kolam],
  ["BusStopShelter", BusStopShelter],
  ["BusStopSign", BusStopSign],
  ["WaterPot", WaterPot],
  ["Streetlight", Streetlight],
  ["Auto", Auto],
  ["Stamp600099", Stamp600099],
] as const;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-5 border-t border-border py-10">
      <h2 className="font-display text-3xl text-tvk-maroon">{title}</h2>
      {children}
    </section>
  );
}

export default async function StyleguidePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const en = locale === "en";
  const t = (ta: string, e: string) => (en ? e : ta);

  return (
    <main className="paper-grain mx-auto max-w-6xl px-5 pb-24 sm:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4 py-6">
        <Logo />
        <LanguageToggle />
      </header>

      <div className="space-y-3 pb-6">
        <p className="font-mono text-sm text-lake-blue">/styleguide · Phase 1</p>
        <h1 className="font-display text-[clamp(44px,8vw,96px)] text-ink">
          {t("வடிவமைப்பு அமைப்பு", "Design system")}
        </h1>
        <p className="max-w-2xl text-lg text-charcoal">
          {t(
            "கொளத்தூர் குரல் தளத்தின் நிறங்கள், எழுத்துருக்கள், கொளத்தூர் கோட்டோவியங்கள் மற்றும் கூறுகள்.",
            "Colours, type, Kolathur line-art and components of the Kolathur Kural portal.",
          )}
        </p>
      </div>

      <Section title={t("நிறங்கள்", "Colour")}>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {COLORS.map(([name, hex]) => (
            <li key={name} className="overflow-hidden rounded-card border border-border bg-white">
              <div className="h-20" style={{ background: `var(${name})` }} />
              <div className="p-3 font-mono text-xs">
                <p className="font-bold">{name}</p>
                <p className="text-muted-foreground">{hex}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section title={t("எழுத்துருக்கள்", "Typography")}>
        <div className="space-y-4">
          <p style={{ fontFamily: "var(--font-display-ta)", fontWeight: 800 }} className="text-5xl">
            மக்கள் சேவகர்
          </p>
          <p
            style={{ fontFamily: "var(--font-display-en)", letterSpacing: "0.02em" }}
            className="text-4xl uppercase"
          >
            Kolathur&apos;s fellow traveller
          </p>
          <p className="font-tamil text-lg">
            உங்கள் குறைக்கு இங்கே ஒரு நிறுத்தம், தீர்வு வரை எங்கள் பயணம் (Noto Sans Tamil)
          </p>
          <p className="font-sans text-lg">
            Your stop for every problem — we ride with you till it&apos;s solved. (Inter)
          </p>
          <p className="font-mono text-2xl font-bold text-tvk-red-deep">KLT-2026-000123</p>
          <p style={{ fontFamily: "var(--font-signature)" }} className="text-3xl text-tvk-maroon">
            — அலுவலகம், எம்.டி.சி. என். தணிகா
          </p>
        </div>
      </Section>

      <Section title={t("கொளத்தூர் கோட்டோவியங்கள்", "Kolathur vectors")}>
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {VECTORS.map(([name, V]) => (
            <li
              key={name}
              className="flex flex-col items-center gap-3 rounded-card border border-border bg-white p-4"
            >
              <div className="flex h-24 items-center">
                <V className="h-20 w-auto max-w-full" animated />
              </div>
              <span className="font-mono text-xs">{name}</span>
            </li>
          ))}
        </ul>
        <div className="space-y-4 rounded-card border border-border bg-white p-5">
          <p className="font-mono text-xs">LakeHorizon · Bunting · RainDrops · RouteBoard</p>
          <LakeHorizon className="h-10 w-full" />
          <BuntingDivider />
          <div className="relative h-28 overflow-hidden rounded-card bg-sky-haze">
            <RainDrops />
          </div>
          <RouteBoard from={t("கொளத்தூர்", "Kolathur")} to="தீர்வு" />
        </div>
      </Section>

      <Section title={t("வகை சின்னங்கள்", "Category icons")}>
        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-7">
          {CATEGORIES.map((c) => (
            <li
              key={c.slug}
              className="flex flex-col items-center gap-2 rounded-card border border-border bg-white p-4 text-center"
            >
              <CategoryIcon slug={c.slug} className="h-12 w-12" />
              <span className="text-sm leading-tight font-semibold">{en ? c.en : c.ta}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title={t("பொத்தான்கள்", "Buttons")}>
        <div className="flex flex-wrap gap-4">
          <Button className="pressable">{t("புகார் அளிக்க", "Submit Issue")}</Button>
          <Button variant="secondary">{t("நிலை அறிய", "Track Issue")}</Button>
          <Button variant="outline">{t("பின்னர்", "Maybe later")}</Button>
          <Button variant="ghost">{t("ரத்து", "Cancel")}</Button>
          <Button variant="link">{t("மேலும்", "See all")}</Button>
          <Button size="lg" className="pressable">
            {t("அடுத்த ஸ்டாப்: தீர்வு", "Next stop: Solution")}
          </Button>
          <Button disabled>{t("அனுப்புகிறது…", "Sending…")}</Button>
        </div>
      </Section>

      <Section title={t("படிவ கூறுகள்", "Form inputs")}>
        <div className="grid gap-6 md:grid-cols-2">
          <Field
            id="sg-title"
            label={t("சுருக்கமான தலைப்பு", "Short title")}
            hint={t("எ.கா. தெருவிளக்கு எரியவில்லை", "e.g. Streetlight not working")}
          >
            <Input placeholder={t("தலைப்பு", "Title")} />
          </Field>
          <Field
            id="sg-street"
            label={t("தெரு", "Street")}
            error={t("தெருவின் பெயரை எழுதுங்கள்.", "Please write the street name.")}
          >
            <Input defaultValue="" />
          </Field>
          <Field id="sg-area" label={t("பகுதி", "Area")}>
            <NativeSelect defaultValue="">
              <option value="" disabled>
                {t("பகுதியைத் தேர்ந்தெடுக்கவும்", "Choose your area")}
              </option>
              <option>கொளத்தூர் · Kolathur</option>
            </NativeSelect>
          </Field>
          <Field id="sg-landmark" label={t("அடையாளம்", "Landmark")} optional>
            <Input />
          </Field>
          <Field id="sg-desc" label={t("விவரம்", "Description")} className="md:col-span-2">
            <Textarea />
          </Field>
          <label className="flex items-start gap-3 md:col-span-2">
            <Checkbox />
            <span>
              {t(
                "என் விவரங்களை இந்த புகாரைத் தீர்ப்பதற்காக மட்டும் பயன்படுத்த ஒப்புக்கொள்கிறேன்.",
                "I agree that my details are used only to resolve this grievance.",
              )}
            </span>
          </label>
        </div>
      </Section>

      <Section title={t("நிலை குறிகள்", "Status chips")}>
        <div className="flex flex-wrap gap-3">
          {GRIEVANCE_STATUSES.map((s) => (
            <StatusChip key={s} status={s} locale={locale} />
          ))}
        </div>
      </Section>

      <Section title={t("அட்டைகள் & பஸ் டிக்கெட்", "Cards & bus ticket")}>
        <div className="grid items-start gap-6 md:grid-cols-2">
          <div className="space-y-4">
            <Card>
              <CardTitle>{t("சாதாரண அட்டை", "Default card")}</CardTitle>
              <p className="mt-2 text-charcoal">
                {t("20px வளைவு, வெதுவெதுப்பான நிழல்.", "20px radius, warm shadow.")}
              </p>
            </Card>
            <Card className="kolam-texture">
              <CardTitle>{t("கோலம் அமைப்புடன்", "With kolam texture")}</CardTitle>
              <p className="mt-2 text-charcoal">
                {t("காகித பகுதிகளுக்கான பின்னணி.", "Background for paper sections.")}
              </p>
            </Card>
            <div className="arch relative h-72 w-56 overflow-hidden bg-charcoal">
              <PhotoPlaceholder className="h-full w-full" />
              <AiLabel />
            </div>
          </div>
          <div className="relative flex justify-center p-8">
            <Kolam className="absolute inset-0 m-auto h-full w-full opacity-30" animated />
            <BusTicket
              ticketNo="KLT-2026-000123"
              issuedAt="2026-12-12T09:15:00Z"
              category={en ? "Streetlights" : "தெருவிளக்கு"}
              area={en ? "Kolathur" : "கொளத்தூர்"}
              locale={locale}
              className="relative"
            />
          </div>
        </div>
      </Section>

      <Section title="AiLabel">
        <div className="flex flex-wrap gap-6">
          <div className="relative h-48 w-40 overflow-hidden rounded-card bg-charcoal">
            <AiLabel />
          </div>
          <div className="relative h-48 w-40 overflow-hidden rounded-card bg-charcoal">
            <AiLabel large />
          </div>
        </div>
        <p className="text-sm text-muted-foreground">
          {t("வலது: தேர்தல் முறை (≥ 10% பரப்பு)", "Right: election mode (≥ 10% of image area)")}
        </p>
      </Section>

      <Section title={t("பின்னணி அமைப்புகள்", "Textures")}>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="paper-grain h-32 rounded-card border border-border bg-paper p-4 font-mono text-xs">
            paper-grain
          </div>
          <div className="kolam-texture h-32 rounded-card border border-border bg-paper p-4 font-mono text-xs">
            kolam-texture
          </div>
          <div className="film-grain relative h-32 rounded-card bg-ink p-4 font-mono text-xs text-white">
            film-grain
          </div>
        </div>
        <div className="route-line h-3 w-full" aria-hidden />
      </Section>

      <footer className="flex items-center gap-4 border-t border-border pt-8">
        <Gopuram className="h-16 w-auto" />
        <Fish className="h-8 w-auto" animated />
        <Stamp600099 className="h-16 w-16" />
      </footer>
    </main>
  );
}

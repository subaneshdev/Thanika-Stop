import { pageMeta } from "@/lib/seo";
import type { Metadata } from "next";
import { MessageCircle, Phone } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AreaMap } from "@/components/area-map";
import { AppointmentForm } from "@/components/forms/appointment-form";
import { PageHeader } from "@/components/site/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getSettings, pick } from "@/lib/data";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages" });
  return pageMeta(locale, "/contact", t("contactTitle"), t("contactIntro"));
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, tc, s] = await Promise.all([
    getTranslations("pages"),
    getTranslations("common"),
    getSettings(),
  ]);
  const pending = tc("placeholder");
  const rows: [string, string | null][] = [
    [t("address"), pick(locale, s.office_address?.ta, s.office_address?.en) || null],
    [t("hours"), pick(locale, s.office_hours?.ta, s.office_hours?.en) || null],
    [t("phone"), s.office_phone],
    ["WhatsApp", s.office_whatsapp],
    [t("email"), s.office_email],
  ];
  return (
    <>
      <PageHeader title={t("contactTitle")} intro={t("contactIntro")} />
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-2">
        <div className="space-y-6">
          <Card>
            <dl className="divide-y divide-border">
              {rows.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[110px_1fr] gap-3 py-3">
                  <dt className="font-semibold">{k}</dt>
                  <dd className={v ? "" : "text-muted-foreground"}>{v ?? pending}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-4 flex flex-wrap gap-3">
              {s.office_phone ? (
                <Button asChild>
                  <a href={`tel:${s.office_phone}`}>
                    <Phone aria-hidden /> {tc("callOffice")}
                  </a>
                </Button>
              ) : null}
              {s.office_whatsapp ? (
                <Button asChild variant="outline">
                  <a
                    href={`https://wa.me/${s.office_whatsapp.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageCircle aria-hidden /> WhatsApp
                  </a>
                </Button>
              ) : null}
            </div>
          </Card>
          {s.office_location ? (
            <AreaMap
              pins={[{ ...s.office_location, name: t("contactTitle") }]}
              label={t("address")}
            />
          ) : null}
        </div>
        <AppointmentForm />
      </div>
    </>
  );
}

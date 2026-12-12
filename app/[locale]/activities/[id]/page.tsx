import { pageMeta } from "@/lib/seo";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PhotoPlaceholder } from "@/components/photo-placeholder";
import { PageHeader } from "@/components/site/page-header";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { getActivity, pick, publicAssetUrl } from "@/lib/data";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}): Promise<Metadata> {
  const { locale, id } = await params;
  const a = await getActivity(id);
  return a ? pageMeta(locale, `/activities/${id}`, pick(locale, a.title_ta, a.title_en) ?? "") : {};
}

export default async function ActivityPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const a = await getActivity(id);
  if (!a) notFound();
  const t = await getTranslations("pages");
  const photos = [a.cover_path, ...(a.photo_paths ?? [])]
    .map(publicAssetUrl)
    .filter(Boolean) as string[];
  const date = new Intl.DateTimeFormat(locale === "en" ? "en-IN" : "ta-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "long",
  }).format(new Date(a.happened_on));

  return (
    <>
      <PageHeader title={pick(locale, a.title_ta, a.title_en)} intro={`${t(a.kind)} · ${date}`} />
      <article className="mx-auto max-w-4xl space-y-8 px-4 py-10 sm:px-6">
        {a.demo ? <p className="font-bold text-tvk-red-deep">DEMO</p> : null}
        <div className="space-y-4 text-lg leading-relaxed whitespace-pre-line">
          {pick(locale, a.body_ta, a.body_en)}
        </div>
        {photos.length ? (
          <ul className="grid gap-4 sm:grid-cols-2">
            {photos.map((src, i) => (
              <li
                key={src}
                className="relative aspect-[4/3] overflow-hidden rounded-card bg-charcoal"
              >
                <Image
                  src={src}
                  alt={`${pick(locale, a.title_ta, a.title_en)} ${i + 1}`}
                  fill
                  sizes="(min-width: 640px) 50vw, 100vw"
                  className="object-cover"
                  unoptimized
                />
              </li>
            ))}
          </ul>
        ) : (
          <PhotoPlaceholder className="aspect-[16/9] rounded-card" />
        )}
        <Button asChild variant="outline">
          <Link href="/activities">← {t("backToActivities")}</Link>
        </Button>
      </article>
    </>
  );
}

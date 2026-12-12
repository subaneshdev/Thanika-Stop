import Image from "next/image";
import { Fish } from "@/components/kolathur-vectors";
import { PhotoPlaceholder } from "@/components/photo-placeholder";
import { Link } from "@/i18n/navigation";
import { pick, publicAssetUrl, type Activity } from "@/lib/data";

export function ActivityCard({
  a,
  locale,
  kindLabel,
}: {
  a: Activity;
  locale: string;
  kindLabel: string;
}) {
  const cover = publicAssetUrl(a.cover_path);
  const date = new Intl.DateTimeFormat(locale === "en" ? "en-IN" : "ta-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
  }).format(new Date(a.happened_on));
  return (
    <Link
      href={`/activities/${a.id}`}
      className="group relative block overflow-hidden rounded-card bg-white shadow-warm transition-transform hover:-translate-y-1"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-charcoal">
        {cover ? (
          <Image
            src={cover}
            alt=""
            fill
            sizes="(min-width: 768px) 33vw, 100vw"
            className="object-cover grayscale transition-[filter,transform] duration-500 group-hover:scale-105 group-hover:grayscale-0"
            unoptimized={cover.startsWith("http")}
          />
        ) : (
          <PhotoPlaceholder className="size-full" icon={Fish} />
        )}
        <span className="absolute top-4 left-0 bg-tvk-red px-3 py-1.5 font-mono text-sm font-bold text-white shadow">
          {date}
        </span>
      </div>
      <div className="space-y-1 p-5">
        <p className="text-xs font-bold tracking-wider text-lake-blue uppercase">{kindLabel}</p>
        <h3 className="text-lg leading-snug font-semibold">
          {pick(locale, a.title_ta, a.title_en)}
        </h3>
        {a.demo ? <p className="text-xs font-bold text-tvk-red-deep">DEMO</p> : null}
      </div>
    </Link>
  );
}

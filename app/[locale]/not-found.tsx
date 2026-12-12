import { Fish } from "@/components/kolathur-vectors";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
  return (
    <section className="kolam-texture flex min-h-[80svh] flex-col items-center justify-center gap-6 px-6 pt-[var(--header-h)] text-center">
      <div className="[--swim-distance:120px]">
        <Fish animated className="h-16 w-auto" />
      </div>
      <h1 className="font-display text-4xl text-tvk-maroon sm:text-6xl">
        இந்த மீன் நீந்திச் சென்றுவிட்டது
      </h1>
      <p className="text-lg">This fish swam away · பக்கம் கிடைக்கவில்லை · Page not found</p>
      <Link
        href="/"
        className="inline-flex h-12 items-center rounded-full bg-tvk-red px-6 font-semibold text-white"
      >
        முகப்பு · Home
      </Link>
    </section>
  );
}

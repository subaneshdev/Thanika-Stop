"use client";

import { Camera, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useRef, useState } from "react";

export type PickedPhoto = { id: string; blob: Blob; url: string };

const MAX_FILES = 3;
const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];

/** Resizes to ≤1600px and re-encodes as JPEG ~80%. Re-encoding through canvas drops EXIF (incl. GPS). */
export async function compressImage(file: Blob): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();
  return await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("encode"))), "image/jpeg", 0.8),
  );
}

export function PhotoPicker({
  photos,
  onChange,
}: {
  photos: PickedPhoto[];
  onChange: (p: PickedPhoto[]) => void;
}) {
  const t = useTranslations("form");
  const te = useTranslations("errors");
  const inputRef = useRef<HTMLInputElement>(null);
  const hintId = useId();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onFiles(files: FileList | null) {
    if (!files) return;
    setError(null);
    setBusy(true);
    const next = [...photos];
    for (const file of Array.from(files)) {
      if (next.length >= MAX_FILES) break;
      if (!TYPES.includes(file.type)) {
        setError(te("photoType"));
        continue;
      }
      if (file.size > MAX_BYTES) {
        setError(te("photoSize"));
        continue;
      }
      try {
        const blob = await compressImage(file);
        next.push({ id: crypto.randomUUID(), blob, url: URL.createObjectURL(blob) });
      } catch {
        setError(te("photoType"));
      }
    }
    onChange(next);
    setBusy(false);
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <fieldset className="space-y-2">
      <legend className="text-base font-semibold">
        {t("photos")}{" "}
        <span className="text-sm font-normal text-muted-foreground">({t("photosHint")})</span>
      </legend>
      <div className="flex flex-wrap gap-3">
        {photos.map((p, i) => (
          <div
            key={p.id}
            className="relative size-24 overflow-hidden rounded-input border-2 border-border"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.url} alt={`${t("photos")} ${i + 1}`} className="size-full object-cover" />
            <button
              type="button"
              onClick={() => {
                URL.revokeObjectURL(p.url);
                onChange(photos.filter((x) => x.id !== p.id));
              }}
              className="absolute top-1 right-1 inline-flex size-8 items-center justify-center rounded-full bg-ink/80 text-white"
              aria-label={`${t("removePhoto")} ${i + 1}`}
            >
              <X aria-hidden className="size-4" />
            </button>
          </div>
        ))}
        {photos.length < MAX_FILES ? (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            aria-describedby={hintId}
            className="flex size-24 flex-col items-center justify-center gap-1 rounded-input border-2 border-dashed border-input bg-white text-sm font-semibold text-charcoal hover:border-ink"
          >
            <Camera aria-hidden className="size-6" />
            {busy ? "…" : t("addPhoto")}
          </button>
        ) : null}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic"
        multiple
        className="sr-only"
        tabIndex={-1}
        aria-label={t("addPhoto")}
        onChange={(e) => onFiles(e.target.files)}
      />
      <p id={hintId} className="sr-only">
        {t("photosHint")}
      </p>
      {error ? (
        <p role="alert" className="text-sm font-semibold text-tvk-red-deep">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}

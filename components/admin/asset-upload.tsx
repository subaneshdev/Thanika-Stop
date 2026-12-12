"use client";

import { useState } from "react";
import { compressImage } from "@/components/grievance/photo-picker";
import { createClient } from "@/lib/supabase/client";

const base = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/public-assets/`;
const urlOf = (p: string) => (p.startsWith("/") ? p : base + p);

/** Uploads photos to the public-assets bucket under activities/… and keeps their paths in a hidden field. */
export function AssetUpload({
  name,
  label,
  initial,
  multiple,
}: {
  name: string;
  label: string;
  initial: string[];
  multiple?: boolean;
}) {
  const [paths, setPaths] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []).slice(0, multiple ? 12 : 1);
    if (!files.length) return;
    setBusy(true);
    setError(null);
    const supabase = createClient();
    const added: string[] = [];
    for (const f of files) {
      const blob = await compressImage(f);
      const path = `activities/${crypto.randomUUID()}.jpg`;
      const { error } = await supabase.storage
        .from("public-assets")
        .upload(path, blob, { contentType: "image/jpeg" });
      if (error) setError("Some photos could not be uploaded.");
      else added.push(path);
    }
    setPaths((p) => (multiple ? [...p, ...added] : added.slice(0, 1)));
    setBusy(false);
    e.target.value = "";
  }

  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold text-charcoal">{label}</p>
      <input type="hidden" name={name} value={paths.join("\n")} />
      {!!paths.length && (
        <ul className="flex flex-wrap gap-2">
          {paths.map((p) => (
            <li key={p} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element -- admin preview */}
              <img src={urlOf(p)} alt="" className="size-24 rounded-lg object-cover" />
              <button
                type="button"
                onClick={() => setPaths((all) => all.filter((x) => x !== p))}
                className="absolute -top-2 -right-2 grid size-6 place-items-center rounded-full bg-ink text-xs text-white"
                aria-label="Remove photo"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
      <label className="inline-flex cursor-pointer items-center rounded-full border-2 border-tvk-maroon px-4 py-1.5 text-sm font-bold text-tvk-maroon hover:bg-yellow-soft">
        {busy
          ? "Uploading…"
          : multiple
            ? "Add photos"
            : paths.length
              ? "Replace photo"
              : "Upload photo"}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple={multiple}
          onChange={onChange}
          disabled={busy}
          className="sr-only"
        />
      </label>
      {error && <p className="text-sm text-tvk-red">{error}</p>}
    </div>
  );
}

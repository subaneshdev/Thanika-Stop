"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { compressImage } from "@/components/grievance/photo-picker";
import { attachResolutionPhotoAction } from "@/lib/admin/grievance-actions";
import { createClient } from "@/lib/supabase/client";

/** Staff upload "after" photos to grievance-media/staff/{grievance}/…; the server records them. */
export function ResolutionUpload({ grievanceId }: { grievanceId: string }) {
  const router = useRouter();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []).slice(0, 4);
    if (!files.length) return;
    setBusy(true);
    setMsg(null);
    const supabase = createClient();
    let ok = 0;
    for (const f of files) {
      const blob = await compressImage(f);
      const path = `staff/${grievanceId}/${crypto.randomUUID()}.jpg`;
      const up = await supabase.storage
        .from("grievance-media")
        .upload(path, blob, { contentType: "image/jpeg", upsert: false });
      if (up.error) continue;
      const r = await attachResolutionPhotoAction(grievanceId, path);
      if (r?.ok) ok++;
    }
    setBusy(false);
    e.target.value = "";
    setMsg(
      ok === files.length
        ? { ok: true, text: `Added ${ok} photo${ok === 1 ? "" : "s"}.` }
        : { ok: false, text: `Added ${ok} of ${files.length}. Try the rest again.` },
    );
    router.refresh();
  }

  return (
    <div className="space-y-2">
      <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-tvk-maroon px-4 py-2 text-sm font-bold text-tvk-maroon hover:bg-yellow-soft">
        {busy ? "Uploading…" : "Add resolution photos"}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          disabled={busy}
          onChange={onChange}
          className="sr-only"
        />
      </label>
      {msg && (
        <p
          role="status"
          className={`text-sm font-semibold ${msg.ok ? "text-leaf-green" : "text-tvk-red"}`}
        >
          {msg.text}
        </p>
      )}
    </div>
  );
}

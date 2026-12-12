// Monthly: deletes citizens' photos and voice notes N months after a ticket is closed/resolved,
// and anonymises name + mobile on tickets closed more than N years ago (site_settings.retention).
import { admin, authorised, json } from "../_shared/env.ts";
import { retentionCutoffs, type Retention } from "../_shared/logic.ts";

Deno.serve(async (req) => {
  if (!authorised(req)) return json({ error: "unauthorised" }, 401);
  const db = admin();
  const { data: setting } = await db
    .from("site_settings")
    .select("value")
    .eq("key", "retention")
    .maybeSingle();
  const { mediaBefore, anonymiseBefore } = retentionCutoffs(setting?.value as Retention | null);

  // 1. Media of tickets finished before the cut-off.
  const finished = (before: string) =>
    db
      .from("grievances")
      .select("id")
      .or(
        `closed_at.lt.${before},and(status.eq.resolved,resolved_at.lt.${before}),and(status.eq.rejected,updated_at.lt.${before})`,
      )
      .limit(1000);
  const { data: old } = await finished(mediaBefore);
  let filesDeleted = 0;
  if (old?.length) {
    const { data: media } = await db
      .from("media")
      .select("id, path")
      .in(
        "grievance_id",
        old.map((g) => g.id),
      )
      .in("kind", ["citizen_photo", "citizen_voice"]);
    if (media?.length) {
      for (let i = 0; i < media.length; i += 100) {
        const chunk = media.slice(i, i + 100);
        const { error } = await db.storage.from("grievance-media").remove(chunk.map((m) => m.path));
        if (!error) {
          await db
            .from("media")
            .delete()
            .in(
              "id",
              chunk.map((m) => m.id),
            );
          filesDeleted += chunk.length;
        }
      }
    }
  }

  // 2. Anonymise long-finished tickets (the public statistics keep working).
  const { data: ancient } = await finished(anonymiseBefore);
  let anonymised = 0;
  if (ancient?.length) {
    const { data, error } = await db
      .from("grievances")
      .update({ citizen_name: null, citizen_phone: null, anonymised_at: new Date().toISOString() })
      .in(
        "id",
        ancient.map((g) => g.id),
      )
      .is("anonymised_at", null)
      .select("id");
    if (!error) anonymised = data?.length ?? 0;
  }

  await db.from("audit_log").insert({
    actor: null,
    action: "retention_run",
    entity: "grievances",
    after: {
      files_deleted: filesDeleted,
      anonymised,
      media_before: mediaBefore,
      anonymise_before: anonymiseBefore,
    },
  });
  return json({ files_deleted: filesDeleted, anonymised });
});

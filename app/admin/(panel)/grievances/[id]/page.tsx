import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm } from "@/components/admin/action-form";
import { PhoneReveal } from "@/components/admin/phone-reveal";
import { ResolutionUpload } from "@/components/admin/resolution-upload";
import { AreaMap } from "@/components/area-map";
import { Input, NativeSelect, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { requireStaff } from "@/lib/admin/auth";
import { dateTime, slaLabel, statusText } from "@/lib/admin/format";
import {
  addNoteAction,
  assignAction,
  markDuplicateAction,
  setStatusAction,
} from "@/lib/admin/grievance-actions";
import { GRIEVANCE_STATUSES } from "@/lib/categories";
import { cn } from "@/lib/utils";

export const metadata = { title: "Grievance" };

export default async function GrievanceDetail({ params }: { params: Promise<{ id: string }> }) {
  const me = await requireStaff();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const { supabase } = me;

  const { data: g } = await supabase
    .from("grievances")
    .select(
      "id, ticket_no, title, description, status, urgency, street, landmark, lat, lng, created_at, due_at, resolved_at, assigned_to, duplicate_of, rating, feedback, reopened_count, lang, citizen_name, demo, categories(name_en, name_ta), areas(name_en, name_ta)",
    )
    .eq("id", id)
    .maybeSingle();
  if (!g) notFound();

  const [{ data: updates }, { data: media }, { data: staff }, { data: hints }, dup] =
    await Promise.all([
      supabase
        .from("grievance_updates")
        .select("id, status, note_ta, note_en, is_public, created_by, created_at")
        .eq("grievance_id", id)
        .order("created_at", { ascending: false }),
      supabase
        .from("media")
        .select("id, kind, path, created_at")
        .eq("grievance_id", id)
        .order("created_at"),
      supabase.from("staff").select("user_id, display_name, role").eq("active", true),
      supabase.rpc("staff_duplicate_hints", { p_id: id }),
      g.duplicate_of
        ? supabase.from("grievances").select("id, ticket_no").eq("id", g.duplicate_of).maybeSingle()
        : Promise.resolve({ data: null }),
    ]);

  const paths = (media ?? []).map((m) => m.path);
  const signed = paths.length
    ? ((await supabase.storage.from("grievance-media").createSignedUrls(paths, 3600)).data ?? [])
    : [];
  const urlOf = new Map<string | null, string>(
    signed.filter((s) => s.signedUrl).map((s) => [s.path, s.signedUrl as string]),
  );
  const names = new Map((staff ?? []).map((s) => [s.user_id, s.display_name]));
  const sla = slaLabel(g.status, g.due_at);
  const photos = (media ?? []).filter((m) => m.kind === "citizen_photo");
  const voices = (media ?? []).filter((m) => m.kind === "citizen_voice");
  const fixes = (media ?? []).filter((m) => m.kind === "resolution_photo");
  const canManage = me.role !== "volunteer";
  const statusChoices = GRIEVANCE_STATUSES.filter(
    (s) => me.role !== "volunteer" || !["closed", "rejected"].includes(s),
  );

  return (
    <div className="space-y-5">
      <Link href="/admin" className="text-sm underline">
        ← Inbox
      </Link>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-sm font-bold text-tvk-red">
            {g.ticket_no}
            {g.demo && (
              <span className="ml-2 rounded bg-silver/40 px-1.5 text-xs text-ink">demo</span>
            )}
          </p>
          <h1 className="text-2xl font-bold text-ink">{g.title}</h1>
          <p className="text-sm text-charcoal">
            {g.categories?.name_en} · {g.areas?.name_en} · received{" "}
            {dateTime.format(new Date(g.created_at))}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-ink px-3 py-1 text-sm font-bold text-white">
            {statusText[g.status]}
          </span>
          {g.urgency !== "normal" && (
            <span className="rounded-full bg-tvk-red px-3 py-1 text-sm font-bold text-white uppercase">
              {g.urgency}
            </span>
          )}
          {sla && (
            <span
              className={cn(
                "rounded-full px-3 py-1 text-sm font-bold",
                sla.overdue ? "bg-tvk-red text-white" : "bg-sky-haze",
              )}
            >
              {sla.text}
            </span>
          )}
        </div>
      </header>

      {dup.data && (
        <p className="rounded-lg bg-yellow-soft p-3 text-sm">
          Closed as a duplicate of{" "}
          <Link className="font-mono font-bold underline" href={`/admin/grievances/${dup.data.id}`}>
            {dup.data.ticket_no}
          </Link>
          .
        </p>
      )}

      {!!hints?.length && (
        <section
          aria-labelledby="dups"
          className="rounded-card border-2 border-tvk-yellow bg-yellow-soft/60 p-4"
        >
          <h2 id="dups" className="font-bold">
            Possible duplicates
          </h2>
          <p className="mb-2 text-xs text-charcoal">
            Open tickets in the same category within 150 m, or on the same street in the last 30
            days.
          </p>
          <ul className="space-y-1 text-sm">
            {hints.map((h) => (
              <li key={h.id}>
                <Link href={`/admin/grievances/${h.id}`} className="font-mono font-bold underline">
                  {h.ticket_no}
                </Link>{" "}
                {h.title} · {statusText[h.status]}
                {h.distance_m != null && ` · ${h.distance_m} m away`}
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="grid gap-5 xl:grid-cols-[1fr_380px]">
        <div className="space-y-5">
          <section className="space-y-3 rounded-card bg-white p-5 shadow-sm">
            <h2 className="font-bold">Citizen</h2>
            <dl className="grid gap-2 text-sm sm:grid-cols-[120px_1fr]">
              <dt className="text-charcoal">Name</dt>
              <dd>{g.citizen_name ?? "–"}</dd>
              <dt className="text-charcoal">Mobile</dt>
              <dd>
                <PhoneReveal grievanceId={g.id} />
              </dd>
              <dt className="text-charcoal">Language</dt>
              <dd>{g.lang === "ta" ? "Tamil" : "English"}</dd>
              <dt className="text-charcoal">Location</dt>
              <dd>
                {g.street}
                {g.landmark && ` (near ${g.landmark})`}, {g.areas?.name_en}
              </dd>
            </dl>
          </section>

          <section className="space-y-3 rounded-card bg-white p-5 shadow-sm">
            <h2 className="font-bold">Description</h2>
            <p className="text-[15px] leading-relaxed whitespace-pre-wrap">{g.description}</p>
            {!!photos.length && (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {photos.map((m) =>
                  urlOf.get(m.path) ? (
                    <a
                      key={m.id}
                      href={urlOf.get(m.path)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element -- short-lived signed URL */}
                      <img
                        src={urlOf.get(m.path)}
                        alt="Citizen photo"
                        className="aspect-square w-full rounded-lg object-cover"
                      />
                    </a>
                  ) : null,
                )}
              </div>
            )}
            {voices.map((m) =>
              urlOf.get(m.path) ? (
                <audio
                  key={m.id}
                  controls
                  preload="none"
                  src={urlOf.get(m.path)}
                  className="w-full"
                >
                  <track kind="captions" />
                </audio>
              ) : null,
            )}
            {g.lat != null && g.lng != null && (
              <div className="h-64 overflow-hidden rounded-lg">
                <AreaMap
                  pins={[{ lat: g.lat, lng: g.lng, name: g.ticket_no }]}
                  label="Pinned location"
                />
              </div>
            )}
            {g.lat != null && g.lng != null && (
              <a
                className="text-sm underline"
                href={`https://www.google.com/maps?q=${g.lat},${g.lng}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open in Google Maps
              </a>
            )}
          </section>

          <section className="space-y-3 rounded-card bg-white p-5 shadow-sm">
            <h2 className="font-bold">Resolution photos</h2>
            {!!fixes.length && (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {fixes.map((m) =>
                  urlOf.get(m.path) ? (
                    // eslint-disable-next-line @next/next/no-img-element -- short-lived signed URL
                    <img
                      key={m.id}
                      src={urlOf.get(m.path)}
                      alt="Resolution photo"
                      className="aspect-square w-full rounded-lg object-cover"
                    />
                  ) : null,
                )}
              </div>
            )}
            <ResolutionUpload grievanceId={g.id} />
          </section>

          {(g.rating || g.feedback || g.reopened_count > 0) && (
            <section className="rounded-card bg-white p-5 text-sm shadow-sm">
              <h2 className="mb-2 font-bold">Citizen feedback</h2>
              {g.rating && (
                <p>
                  Rating: {"★".repeat(g.rating)}
                  {"☆".repeat(5 - g.rating)}
                </p>
              )}
              {g.feedback && <p className="mt-1 whitespace-pre-wrap">{g.feedback}</p>}
              {g.reopened_count > 0 && (
                <p className="mt-1 text-tvk-red">Reopened {g.reopened_count}×</p>
              )}
            </section>
          )}

          <section className="rounded-card bg-white p-5 shadow-sm">
            <h2 className="mb-3 font-bold">Timeline</h2>
            <ol className="space-y-3">
              {(updates ?? []).map((u) => (
                <li
                  key={u.id}
                  className={cn(
                    "rounded-lg border-l-4 p-3 text-sm",
                    u.is_public ? "border-tvk-red bg-paper" : "border-charcoal bg-silver/20",
                  )}
                >
                  <p className="text-xs text-charcoal">
                    {dateTime.format(new Date(u.created_at))} ·{" "}
                    {u.created_by ? (names.get(u.created_by) ?? "Citizen") : "Citizen / system"}
                    {u.status && (
                      <>
                        {" "}
                        · <b>{statusText[u.status]}</b>
                      </>
                    )}
                    {!u.is_public && (
                      <span className="ml-2 rounded bg-ink px-1.5 text-[10px] font-bold text-white">
                        INTERNAL
                      </span>
                    )}
                  </p>
                  {u.note_ta && <p className="mt-1 font-tamil">{u.note_ta}</p>}
                  {u.note_en && <p className="mt-0.5 text-charcoal">{u.note_en}</p>}
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside className="space-y-5">
          <section className="rounded-card bg-white p-5 shadow-sm">
            <h2 className="mb-3 font-bold">Change status</h2>
            <ActionForm action={setStatusAction} submitLabel="Update status" resetOnSuccess>
              <input type="hidden" name="id" value={g.id} />
              <div className="space-y-1">
                <Label htmlFor="status">Status</Label>
                <NativeSelect
                  id="status"
                  name="status"
                  defaultValue={g.status}
                  className="h-10 text-sm"
                >
                  {statusChoices.map((s) => (
                    <option key={s} value={s}>
                      {statusText[s]}
                    </option>
                  ))}
                </NativeSelect>
              </div>
              <div className="space-y-1">
                <Label htmlFor="note_ta">Public note in Tamil (required)</Label>
                <Textarea
                  id="note_ta"
                  name="note_ta"
                  required
                  minLength={3}
                  maxLength={2000}
                  lang="ta"
                  className="min-h-20 text-sm"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="note_en">Public note in English (optional)</Label>
                <Textarea
                  id="note_en"
                  name="note_en"
                  maxLength={2000}
                  className="min-h-16 text-sm"
                />
              </div>
              <p className="text-xs text-charcoal">The citizen sees this note on their ticket.</p>
            </ActionForm>
          </section>

          {canManage && (
            <section className="rounded-card bg-white p-5 shadow-sm">
              <h2 className="mb-3 font-bold">Assign</h2>
              <p className="mb-2 text-sm text-charcoal">
                Now: {g.assigned_to ? (names.get(g.assigned_to) ?? "Staff") : "nobody"}
              </p>
              <ActionForm action={assignAction} submitLabel="Assign">
                <input type="hidden" name="id" value={g.id} />
                <Label htmlFor="assignee" className="sr-only">
                  Assign to
                </Label>
                <NativeSelect
                  id="assignee"
                  name="assignee"
                  defaultValue={g.assigned_to ?? ""}
                  className="h-10 text-sm"
                  required
                >
                  <option value="">Choose staff…</option>
                  {(staff ?? []).map((s) => (
                    <option key={s.user_id} value={s.user_id}>
                      {s.display_name} ({s.role.replace("_", " ")})
                    </option>
                  ))}
                </NativeSelect>
              </ActionForm>
            </section>
          )}

          <section className="rounded-card bg-white p-5 shadow-sm">
            <h2 className="mb-1 font-bold">Internal note</h2>
            <p className="mb-2 text-xs text-charcoal">
              Only staff can see this. Never shown to the citizen.
            </p>
            <ActionForm
              action={addNoteAction}
              submitLabel="Add note"
              variant="outline"
              resetOnSuccess
            >
              <input type="hidden" name="id" value={g.id} />
              <Label htmlFor="note" className="sr-only">
                Note
              </Label>
              <Textarea
                id="note"
                name="note"
                required
                minLength={2}
                maxLength={2000}
                className="min-h-20 text-sm"
              />
            </ActionForm>
          </section>

          {canManage && !g.duplicate_of && (
            <section className="rounded-card bg-white p-5 shadow-sm">
              <h2 className="mb-1 font-bold">Mark as duplicate</h2>
              <p className="mb-2 text-xs text-charcoal">
                Closes this ticket and tells the citizen which ticket covers it.
              </p>
              <ActionForm
                action={markDuplicateAction}
                submitLabel="Mark duplicate"
                variant="outline"
              >
                <input type="hidden" name="id" value={g.id} />
                <Label htmlFor="ticket" className="sr-only">
                  Original ticket number
                </Label>
                <Input
                  id="ticket"
                  name="ticket"
                  placeholder="KLT-2026-000123"
                  required
                  pattern="[Kk][Ll][Tt]-\d{4}-\d{6}"
                  className="h-10 font-mono text-sm"
                />
              </ActionForm>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}

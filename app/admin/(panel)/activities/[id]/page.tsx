import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm } from "@/components/admin/action-form";
import { AssetUpload } from "@/components/admin/asset-upload";
import { AreaField, CheckField, PageTitle, Panel, TextField } from "@/components/admin/fields";
import { NativeSelect } from "@/components/ui/input";
import { requireStaff } from "@/lib/admin/auth";
import { deleteActivityAction, saveActivityAction } from "@/lib/admin/cms-actions";

export const metadata = { title: "Edit activity" };

export default async function ActivityEditor({ params }: { params: Promise<{ id: string }> }) {
  const { supabase } = await requireStaff(["super_admin", "coordinator"]);
  const { id } = await params;
  const isNew = id === "new";
  let a: {
    id?: string;
    kind?: string;
    title_ta?: string;
    title_en?: string | null;
    body_ta?: string | null;
    body_en?: string | null;
    happened_on?: string;
    published?: boolean;
    cover_path?: string | null;
    photo_paths?: string[];
  } = {};
  if (!isNew) {
    if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
    const { data } = await supabase.from("activities").select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    a = data;
  }
  return (
    <div className="max-w-4xl space-y-4">
      <Link href="/admin/activities" className="text-sm underline">
        ← Activities
      </Link>
      <PageTitle
        title={isNew ? "New activity" : "Edit activity"}
        intro="Write facts only. Don't attribute quotes to him unless the office has approved the exact words."
      />
      <Panel>
        <ActionForm action={saveActivityAction} submitLabel={isNew ? "Create" : "Save"}>
          <input type="hidden" name="id" value={a.id ?? ""} />
          <div className="grid gap-3 md:grid-cols-3">
            <div className="space-y-1">
              <label htmlFor="kind" className="text-xs font-semibold text-charcoal">
                Type *
              </label>
              <NativeSelect
                id="kind"
                name="kind"
                defaultValue={a.kind ?? "meeting"}
                className="h-10 text-sm"
              >
                <option value="meeting">Meeting</option>
                <option value="field_visit">Field visit</option>
                <option value="welfare">Welfare</option>
                <option value="event">Event</option>
              </NativeSelect>
            </div>
            <TextField
              name="happened_on"
              label="Date"
              type="date"
              required
              defaultValue={a.happened_on ?? new Date().toISOString().slice(0, 10)}
            />
            <div className="flex items-end pb-2">
              <CheckField
                name="published"
                label="Published (visible to the public)"
                defaultChecked={a.published ?? false}
              />
            </div>
            <TextField
              name="title_ta"
              label="Title (Tamil)"
              required
              defaultValue={a.title_ta}
              lang="ta"
              className="md:col-span-3"
            />
            <TextField
              name="title_en"
              label="Title (English)"
              defaultValue={a.title_en}
              className="md:col-span-3"
            />
            <AreaField
              name="body_ta"
              label="Description (Tamil)"
              defaultValue={a.body_ta}
              lang="ta"
              rows={5}
              className="md:col-span-3"
            />
            <AreaField
              name="body_en"
              label="Description (English)"
              defaultValue={a.body_en}
              rows={5}
              className="md:col-span-3"
            />
          </div>
          <AssetUpload
            name="cover_path"
            label="Cover photo"
            initial={a.cover_path ? [a.cover_path] : []}
          />
          <AssetUpload name="photo_paths" label="Gallery" initial={a.photo_paths ?? []} multiple />
        </ActionForm>
      </Panel>
      {!isNew && (
        <Panel className="border-2 border-tvk-red/30">
          <h2 className="mb-2 font-bold text-tvk-red">Delete activity</h2>
          <ActionForm
            action={deleteActivityAction}
            submitLabel="Delete permanently"
            variant="outline"
          >
            <input type="hidden" name="id" value={a.id} />
          </ActionForm>
        </Panel>
      )}
    </div>
  );
}

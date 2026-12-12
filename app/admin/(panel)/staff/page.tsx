import { ActionForm } from "@/components/admin/action-form";
import { CheckField, PageTitle, Panel, TextField } from "@/components/admin/fields";
import { NativeSelect } from "@/components/ui/input";
import { requireStaff } from "@/lib/admin/auth";
import { createStaffAction, saveStaffAction } from "@/lib/admin/cms-actions";

export const metadata = { title: "Staff" };

function RoleAndAreas({
  role,
  areaIds,
  areas,
  idPrefix,
}: {
  role: string;
  areaIds: number[];
  areas: { id: number; name_en: string }[];
  idPrefix: string;
}) {
  return (
    <>
      <div className="space-y-1">
        <label htmlFor={`${idPrefix}-role`} className="text-xs font-semibold text-charcoal">
          Role *
        </label>
        <NativeSelect
          id={`${idPrefix}-role`}
          name="role"
          defaultValue={role}
          className="h-10 text-sm"
        >
          <option value="volunteer">Volunteer: only tickets assigned to them</option>
          <option value="coordinator">Coordinator: tickets in their areas</option>
          <option value="super_admin">Super admin: everything</option>
        </NativeSelect>
      </div>
      <fieldset className="md:col-span-3">
        <legend className="text-xs font-semibold text-charcoal">Areas (for coordinators)</legend>
        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
          {areas.map((a) => (
            <label key={a.id} className="flex items-center gap-1.5 text-sm">
              <input
                type="checkbox"
                name="area_ids"
                value={a.id}
                defaultChecked={areaIds.includes(a.id)}
                className="size-4 accent-tvk-red"
              />
              {a.name_en}
            </label>
          ))}
        </div>
      </fieldset>
    </>
  );
}

export default async function StaffPage() {
  const { supabase } = await requireStaff(["super_admin"]);
  const [{ data: staff }, { data: areas }] = await Promise.all([
    supabase.from("staff").select("*").order("created_at"),
    supabase.from("areas").select("id, name_en").order("sort"),
  ]);
  return (
    <div className="max-w-5xl space-y-4">
      <PageTitle
        title="Staff"
        intro="Who can sign in to this panel. Everyone must set up an authenticator app at first sign-in. Deactivate people who leave instead of deleting them, so the history stays intact."
      />
      {(staff ?? []).map((s) => (
        <Panel key={s.user_id} className={s.active ? "" : "opacity-70"}>
          <ActionForm action={saveStaffAction}>
            <input type="hidden" name="user_id" value={s.user_id} />
            <div className="grid gap-3 md:grid-cols-3">
              <TextField
                name="display_name"
                label="Name shown to residents (first name used)"
                defaultValue={s.display_name}
                required
              />
              <TextField
                name="phone"
                label="Work phone (for alerts)"
                defaultValue={s.phone}
                inputMode="tel"
              />
              <RoleAndAreas
                role={s.role}
                areaIds={s.area_ids}
                areas={areas ?? []}
                idPrefix={s.user_id}
              />
            </div>
            <CheckField name="active" label="Active" defaultChecked={s.active} />
          </ActionForm>
        </Panel>
      ))}
      <Panel className="border-2 border-dashed border-silver">
        <h2 className="mb-3 font-bold">Add staff member</h2>
        <ActionForm action={createStaffAction} submitLabel="Create login" resetOnSuccess>
          <div className="grid gap-3 md:grid-cols-3">
            <TextField name="email" label="Email" type="email" required autoComplete="off" />
            <TextField name="display_name" label="Name" required />
            <RoleAndAreas role="volunteer" areaIds={[]} areas={areas ?? []} idPrefix="new" />
          </div>
        </ActionForm>
      </Panel>
    </div>
  );
}

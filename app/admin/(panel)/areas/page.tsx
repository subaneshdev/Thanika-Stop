import { ActionForm } from "@/components/admin/action-form";
import { CheckField, PageTitle, Panel, TextField } from "@/components/admin/fields";
import { requireStaff } from "@/lib/admin/auth";
import { saveAreaAction } from "@/lib/admin/cms-actions";

export const metadata = { title: "Areas" };

type Row = {
  id?: number;
  name_ta?: string;
  name_en?: string;
  ward_no?: string | null;
  pincode?: string | null;
  lat?: number | null;
  lng?: number | null;
  sort?: number;
  verified?: boolean;
  active?: boolean;
};

function AreaFields({ a }: { a: Row }) {
  return (
    <>
      <input type="hidden" name="id" value={a.id ?? ""} />
      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-8">
        <TextField
          name="name_ta"
          label="Name (Tamil)"
          defaultValue={a.name_ta}
          required
          lang="ta"
          className="lg:col-span-2"
        />
        <TextField
          name="name_en"
          label="Name (English)"
          defaultValue={a.name_en}
          required
          className="lg:col-span-2"
        />
        <TextField name="ward_no" label="Ward no." defaultValue={a.ward_no} />
        <TextField name="pincode" label="Pincode" defaultValue={a.pincode} inputMode="numeric" />
        <TextField name="lat" label="Latitude" defaultValue={a.lat} inputMode="decimal" />
        <TextField name="lng" label="Longitude" defaultValue={a.lng} inputMode="decimal" />
        <TextField name="sort" label="Order" type="number" defaultValue={a.sort ?? 0} />
      </div>
      <div className="flex flex-wrap gap-5">
        <CheckField
          name="verified"
          label="Verified by the office"
          defaultChecked={a.verified ?? false}
        />
        <CheckField
          name="active"
          label="Shown in the complaint form"
          defaultChecked={a.active ?? true}
        />
      </div>
    </>
  );
}

export default async function AreasPage() {
  const { supabase } = await requireStaff(["super_admin"]);
  const { data } = await supabase.from("areas").select("*").order("sort");
  const unverified = (data ?? []).filter((a) => !a.verified).length;
  return (
    <div className="max-w-6xl space-y-4">
      <PageTitle
        title="Areas"
        intro="Neighbourhoods residents pick in the complaint form. Ward numbers and map points must come from official records."
      />
      {unverified > 0 && (
        <p className="rounded-lg bg-yellow-soft p-3 text-sm font-semibold">
          {unverified} area{unverified === 1 ? " is" : "s are"} not yet verified by the office.
        </p>
      )}
      {(data ?? []).map((a) => (
        <Panel key={a.id}>
          <ActionForm action={saveAreaAction}>
            <AreaFields a={a} />
          </ActionForm>
        </Panel>
      ))}
      <Panel className="border-2 border-dashed border-silver">
        <h2 className="mb-3 font-bold">Add an area</h2>
        <ActionForm action={saveAreaAction} submitLabel="Add area" resetOnSuccess>
          <AreaFields a={{}} />
        </ActionForm>
      </Panel>
    </div>
  );
}

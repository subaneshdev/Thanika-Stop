import { ActionForm } from "@/components/admin/action-form";
import { CheckField, PageTitle, Panel, TextField } from "@/components/admin/fields";
import { requireStaff } from "@/lib/admin/auth";
import { saveContactAction } from "@/lib/admin/cms-actions";

export const metadata = { title: "Civic contacts" };

type Row = {
  id?: number;
  name_ta?: string;
  name_en?: string;
  phone?: string;
  notes_ta?: string | null;
  notes_en?: string | null;
  sort?: number;
  active?: boolean;
};

function ContactFields({ c }: { c: Row }) {
  return (
    <>
      <input type="hidden" name="id" value={c.id ?? ""} />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <TextField
          name="name_ta"
          label="Name (Tamil)"
          defaultValue={c.name_ta}
          required
          lang="ta"
        />
        <TextField name="name_en" label="Name (English)" defaultValue={c.name_en} required />
        <TextField name="phone" label="Phone" defaultValue={c.phone} required inputMode="tel" />
        <TextField name="sort" label="Order" type="number" defaultValue={c.sort ?? 0} />
        <TextField
          name="notes_ta"
          label="Note (Tamil)"
          defaultValue={c.notes_ta}
          lang="ta"
          className="lg:col-span-2"
        />
        <TextField
          name="notes_en"
          label="Note (English)"
          defaultValue={c.notes_en}
          className="lg:col-span-2"
        />
      </div>
      <CheckField name="active" label="Show on the public site" defaultChecked={c.active ?? true} />
    </>
  );
}

export default async function ContactsPage() {
  const { supabase } = await requireStaff(["super_admin"]);
  const { data } = await supabase.from("civic_contacts").select("*").order("sort");
  return (
    <div className="max-w-5xl space-y-4">
      <PageTitle
        title="Civic contacts"
        intro="Official helplines shown on the Know Kolathur and Contact pages. Add only numbers you have verified from an official source."
      />
      {(data ?? []).map((c) => (
        <Panel key={c.id}>
          <ActionForm action={saveContactAction}>
            <ContactFields c={c} />
          </ActionForm>
        </Panel>
      ))}
      <Panel className="border-2 border-dashed border-silver">
        <h2 className="mb-3 font-bold">Add a contact</h2>
        <ActionForm action={saveContactAction} submitLabel="Add contact" resetOnSuccess>
          <ContactFields c={{}} />
        </ActionForm>
      </Panel>
    </div>
  );
}

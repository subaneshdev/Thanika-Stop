import { ActionForm } from "@/components/admin/action-form";
import { CheckField, PageTitle, Panel, TextField } from "@/components/admin/fields";
import { categoryIcons, CategoryIcon } from "@/components/kolathur-vectors";
import { requireStaff } from "@/lib/admin/auth";
import { saveCategoryAction } from "@/lib/admin/cms-actions";

export const metadata = { title: "Categories" };

type Row = {
  id?: number;
  slug?: string;
  name_ta?: string;
  name_en?: string;
  icon?: string;
  sla_hours?: number;
  sort?: number;
  active?: boolean;
};

function CategoryFields({ c }: { c: Row }) {
  return (
    <>
      <input type="hidden" name="id" value={c.id ?? ""} />
      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-7">
        <TextField
          name="name_ta"
          label="Name (Tamil)"
          defaultValue={c.name_ta}
          required
          lang="ta"
          className="lg:col-span-2"
        />
        <TextField
          name="name_en"
          label="Name (English)"
          defaultValue={c.name_en}
          required
          className="lg:col-span-2"
        />
        <TextField
          name="slug"
          label="Slug"
          defaultValue={c.slug}
          required
          pattern="[a-z0-9-]{2,40}"
          readOnly={!!c.id}
        />
        <TextField
          name="icon"
          label="Icon"
          defaultValue={c.icon ?? "other"}
          required
          list="category-icons"
        />
        <TextField
          name="sla_hours"
          label="SLA (hours)"
          type="number"
          min={1}
          defaultValue={c.sla_hours ?? 168}
          required
        />
        <TextField name="sort" label="Order" type="number" defaultValue={c.sort ?? 0} />
      </div>
      <CheckField name="active" label="Shown to residents" defaultChecked={c.active ?? true} />
    </>
  );
}

export default async function CategoriesPage() {
  const { supabase } = await requireStaff(["super_admin"]);
  const { data } = await supabase.from("categories").select("*").order("sort");
  return (
    <div className="max-w-6xl space-y-4">
      <PageTitle
        title="Categories"
        intro="Problem types, their icons and how many hours the team has to resolve them (SLA). Changing the SLA affects new tickets only."
      />
      <datalist id="category-icons">
        {Object.keys(categoryIcons).map((k) => (
          <option key={k} value={k} />
        ))}
      </datalist>
      {(data ?? []).map((c) => (
        <Panel key={c.id}>
          <div className="mb-2 flex items-center gap-2">
            <CategoryIcon slug={c.icon} className="size-7 text-tvk-red" />
            <h2 className="font-bold">{c.name_en}</h2>
          </div>
          <ActionForm action={saveCategoryAction}>
            <CategoryFields c={c} />
          </ActionForm>
        </Panel>
      ))}
      <Panel className="border-2 border-dashed border-silver">
        <h2 className="mb-3 font-bold">Add a category</h2>
        <ActionForm action={saveCategoryAction} submitLabel="Add category" resetOnSuccess>
          <CategoryFields c={{}} />
        </ActionForm>
      </Panel>
    </div>
  );
}

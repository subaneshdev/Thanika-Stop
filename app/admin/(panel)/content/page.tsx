import { ActionForm } from "@/components/admin/action-form";
import { AreaField, PageTitle, Panel } from "@/components/admin/fields";
import { requireStaff } from "@/lib/admin/auth";
import { saveContentAction } from "@/lib/admin/cms-actions";

export const metadata = { title: "Messages" };

const LABELS: Record<string, string> = {
  welcome: "Welcome card message",
  guide_step_1: "Form guide · step 1",
  guide_step_2: "Form guide · step 2",
  guide_step_3: "Form guide · step 3",
  guide_success: "Form guide · after submitting",
  home_stop_message: "Home page · “This is your stop” message",
};

export default async function ContentPage() {
  const { supabase } = await requireStaff(["super_admin"]);
  const { data } = await supabase
    .from("site_content")
    .select("key, value_ta, value_en")
    .order("key");
  return (
    <div className="max-w-4xl space-y-4">
      <PageTitle
        title="Messages"
        intro="Office-approved text shown on the public site in Tamil and English. Only publish words the office has approved; do not write new quotes for him."
      />
      {(data ?? []).map((row) => (
        <Panel key={row.key}>
          <h2 className="mb-3 font-bold">
            {LABELS[row.key] ?? row.key}{" "}
            <code className="ml-1 text-xs text-charcoal">{row.key}</code>
          </h2>
          <ActionForm action={saveContentAction}>
            <input type="hidden" name="key" value={row.key} />
            <div className="grid gap-3 md:grid-cols-2">
              <AreaField
                name="value_ta"
                label="Tamil"
                defaultValue={row.value_ta}
                required
                lang="ta"
                rows={row.key === "welcome" ? 6 : 2}
              />
              <AreaField
                name="value_en"
                label="English"
                defaultValue={row.value_en}
                required
                rows={row.key === "welcome" ? 6 : 2}
              />
            </div>
          </ActionForm>
        </Panel>
      ))}
    </div>
  );
}

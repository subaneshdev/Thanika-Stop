import { ActionForm } from "@/components/admin/action-form";
import { AreaField, CheckField, PageTitle, Panel, TextField } from "@/components/admin/fields";
import { requireStaff } from "@/lib/admin/auth";
import { saveSettingsAction } from "@/lib/admin/cms-actions";
import type { SiteSettings } from "@/lib/data";

export const metadata = { title: "Site settings" };

export default async function SettingsPage() {
  const { supabase } = await requireStaff(["super_admin"]);
  const { data } = await supabase.from("site_settings").select("key, value");
  const s = Object.fromEntries((data ?? []).map((r) => [r.key, r.value])) as Partial<SiteSettings>;
  return (
    <div className="max-w-4xl">
      <PageTitle
        title="Site settings"
        intro="Modes, the office's contact details and helplines. Empty fields show “To be added soon” on the public site."
      />
      <ActionForm action={saveSettingsAction} submitLabel="Save settings" className="space-y-5">
        <Panel>
          <h2 className="mb-3 font-bold">Modes</h2>
          <div className="space-y-2">
            <CheckField
              name="monsoon_mode"
              label="Monsoon mode: rain help banner, waterlogging first, helplines"
              defaultChecked={!!s.monsoon_mode}
            />
            <CheckField
              name="election_mode"
              label="Election mode: hides campaign content, enlarges every AI label"
              defaultChecked={!!s.election_mode}
            />
            <CheckField
              name="maintenance_mode"
              label="Maintenance mode: pauses new complaints (shows WhatsApp fallback)"
              defaultChecked={!!s.maintenance_mode}
            />
          </div>
        </Panel>
        <Panel>
          <h2 className="mb-1 font-bold">His title</h2>
          <p className="mb-3 text-xs text-charcoal">
            Exactly as the office approves it. Never “MLA”. Left empty, the site shows the
            placeholder title.
          </p>
          <div className="grid gap-3 md:grid-cols-2">
            <TextField
              name="leader_title_ta"
              label="Title (Tamil)"
              defaultValue={s.leader_title?.ta}
              lang="ta"
            />
            <TextField
              name="leader_title_en"
              label="Title (English)"
              defaultValue={s.leader_title?.en}
            />
          </div>
        </Panel>
        <Panel>
          <h2 className="mb-3 font-bold">Office contact</h2>
          <div className="grid gap-3 md:grid-cols-3">
            <TextField
              name="office_phone"
              label="Phone"
              defaultValue={s.office_phone}
              inputMode="tel"
            />
            <TextField
              name="office_whatsapp"
              label="WhatsApp"
              defaultValue={s.office_whatsapp}
              inputMode="tel"
            />
            <TextField
              name="office_email"
              label="Email"
              type="email"
              defaultValue={s.office_email}
            />
            <AreaField
              name="office_address_ta"
              label="Address (Tamil)"
              defaultValue={s.office_address?.ta}
              lang="ta"
              className="md:col-span-3 lg:col-span-1"
            />
            <AreaField
              name="office_address_en"
              label="Address (English)"
              defaultValue={s.office_address?.en}
              className="md:col-span-3 lg:col-span-1"
            />
            <div className="grid gap-3 md:col-span-3 lg:col-span-1">
              <TextField
                name="office_lat"
                label="Map latitude"
                defaultValue={s.office_location?.lat}
                inputMode="decimal"
              />
              <TextField
                name="office_lng"
                label="Map longitude"
                defaultValue={s.office_location?.lng}
                inputMode="decimal"
              />
            </div>
            <TextField
              name="office_hours_ta"
              label="Hours (Tamil)"
              defaultValue={s.office_hours?.ta}
              lang="ta"
              className="md:col-span-3 lg:col-span-1"
            />
            <TextField
              name="office_hours_en"
              label="Hours (English)"
              defaultValue={s.office_hours?.en}
              className="md:col-span-3 lg:col-span-2"
            />
          </div>
        </Panel>
        <Panel>
          <h2 className="mb-3 font-bold">Helplines and social links</h2>
          <div className="grid gap-3">
            <AreaField
              name="emergency_helplines"
              label="Emergency helplines (JSON)"
              rows={5}
              defaultValue={JSON.stringify(s.emergency_helplines ?? [], null, 2)}
              hint='Format: [{"label_ta": "…", "label_en": "…", "phone": "1913"}]. Verified official numbers only.'
            />
            <AreaField
              name="social_links"
              label="Official social links (JSON)"
              rows={4}
              defaultValue={JSON.stringify(s.social_links ?? [], null, 2)}
              hint='Format: [{"label": "Facebook", "url": "https://…"}]'
            />
          </div>
        </Panel>
      </ActionForm>
    </div>
  );
}

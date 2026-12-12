import { PageTitle, Panel } from "@/components/admin/fields";
import { StatusSelectForm } from "@/components/admin/status-select-form";
import { requireStaff } from "@/lib/admin/auth";
import { dateOnly, dateTime } from "@/lib/admin/format";

export const metadata = { title: "Requests" };

export default async function RequestsPage() {
  const me = await requireStaff(["super_admin", "coordinator"]);
  const { supabase } = me;
  const [vol, appt, dreq, areas] = await Promise.all([
    supabase.from("volunteers").select("*").order("created_at", { ascending: false }).limit(200),
    supabase.from("appointments").select("*").order("created_at", { ascending: false }).limit(200),
    me.role === "super_admin"
      ? supabase
          .from("data_requests")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(200)
      : Promise.resolve({ data: null }),
    supabase.from("areas").select("id, name_en"),
  ]);
  const areaName = new Map((areas.data ?? []).map((a) => [a.id, a.name_en]));
  const th = "px-3 py-2 text-left text-xs uppercase tracking-wide text-charcoal";
  const td = "px-3 py-2 align-top";
  return (
    <div className="space-y-6">
      <PageTitle
        title="Requests"
        intro="Volunteer sign-ups, meeting requests and privacy (data) requests from the public site. Phone numbers here are for calling back only."
      />

      <Panel className="overflow-x-auto p-0">
        <h2 className="px-5 pt-4 font-bold">Volunteers</h2>
        <table className="w-full min-w-[760px] text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className={th}>Name</th>
              <th className={th}>Mobile</th>
              <th className={th}>Area</th>
              <th className={th}>Skills</th>
              <th className={th}>Availability</th>
              <th className={th}>Signed up</th>
              <th className={th}>Status</th>
            </tr>
          </thead>
          <tbody>
            {(vol.data ?? []).map((v) => (
              <tr key={v.id} className="border-b border-border last:border-0">
                <td className={td}>{v.full_name}</td>
                <td className={`${td} font-mono`}>
                  <a className="underline" href={`tel:${v.phone}`}>
                    {v.phone}
                  </a>
                </td>
                <td className={td}>{v.area_id ? areaName.get(v.area_id) : "–"}</td>
                <td className={td}>{v.skills.join(", ") || "–"}</td>
                <td className={td}>{v.availability ?? "–"}</td>
                <td className={td}>{dateOnly.format(new Date(v.created_at))}</td>
                <td className={td}>
                  <StatusSelectForm
                    table="volunteers"
                    id={v.id}
                    status={v.status}
                    options={["new", "contacted", "active", "inactive"]}
                  />
                </td>
              </tr>
            ))}
            {!vol.data?.length && (
              <tr>
                <td colSpan={7} className="px-3 py-6 text-center text-charcoal">
                  No volunteer sign-ups yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Panel>

      <Panel className="overflow-x-auto p-0">
        <h2 className="px-5 pt-4 font-bold">Meeting requests</h2>
        <table className="w-full min-w-[760px] text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className={th}>Name</th>
              <th className={th}>Mobile</th>
              <th className={th}>Purpose</th>
              <th className={th}>Preferred date</th>
              <th className={th}>Received</th>
              <th className={th}>Status</th>
            </tr>
          </thead>
          <tbody>
            {(appt.data ?? []).map((a) => (
              <tr key={a.id} className="border-b border-border last:border-0">
                <td className={td}>{a.full_name}</td>
                <td className={`${td} font-mono`}>
                  <a className="underline" href={`tel:${a.phone}`}>
                    {a.phone}
                  </a>
                </td>
                <td className={`${td} max-w-sm whitespace-pre-wrap`}>{a.purpose}</td>
                <td className={td}>
                  {a.preferred_date ? dateOnly.format(new Date(a.preferred_date)) : "–"}
                </td>
                <td className={td}>{dateTime.format(new Date(a.created_at))}</td>
                <td className={td}>
                  <StatusSelectForm
                    table="appointments"
                    id={a.id}
                    status={a.status}
                    options={["requested", "scheduled", "done", "declined"]}
                  />
                </td>
              </tr>
            ))}
            {!appt.data?.length && (
              <tr>
                <td colSpan={6} className="px-3 py-6 text-center text-charcoal">
                  No meeting requests yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Panel>

      {dreq.data && (
        <Panel className="overflow-x-auto p-0">
          <h2 className="px-5 pt-4 font-bold">Privacy requests (DPDP Act)</h2>
          <p className="px-5 text-xs text-charcoal">
            Respond within 30 days. Deletion: anonymise the person&apos;s tickets and remove their
            media.
          </p>
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className={th}>Mobile</th>
                <th className={th}>Type</th>
                <th className={th}>Details</th>
                <th className={th}>Received</th>
                <th className={th}>Status</th>
              </tr>
            </thead>
            <tbody>
              {dreq.data.map((d) => (
                <tr key={d.id} className="border-b border-border last:border-0">
                  <td className={`${td} font-mono`}>{d.phone}</td>
                  <td className={td}>{d.request_type}</td>
                  <td className={`${td} max-w-sm whitespace-pre-wrap`}>{d.details ?? "–"}</td>
                  <td className={td}>{dateTime.format(new Date(d.created_at))}</td>
                  <td className={td}>
                    <StatusSelectForm
                      table="data_requests"
                      id={d.id}
                      status={d.status}
                      options={["open", "in_progress", "done", "rejected"]}
                    />
                  </td>
                </tr>
              ))}
              {!dreq.data.length && (
                <tr>
                  <td colSpan={5} className="px-3 py-6 text-center text-charcoal">
                    No privacy requests.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </Panel>
      )}
    </div>
  );
}

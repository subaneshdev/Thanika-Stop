import Link from "next/link";
import { PageTitle, Panel } from "@/components/admin/fields";
import { Button } from "@/components/ui/button";
import { requireStaff } from "@/lib/admin/auth";
import { dateOnly } from "@/lib/admin/format";

export const metadata = { title: "Activities" };

const KIND: Record<string, string> = {
  meeting: "Meeting",
  field_visit: "Field visit",
  welfare: "Welfare",
  event: "Event",
};

export default async function ActivitiesAdmin() {
  const { supabase } = await requireStaff(["super_admin", "coordinator"]);
  const { data } = await supabase
    .from("activities")
    .select("id, kind, title_ta, title_en, happened_on, published, demo")
    .order("happened_on", { ascending: false });
  return (
    <div className="max-w-5xl space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PageTitle
          title="Activities"
          intro="Meetings, field visits, welfare work and events on the public Activities page. Use real, consented photos only."
        />
        <Button asChild size="sm">
          <Link href="/admin/activities/new">New activity</Link>
        </Button>
      </div>
      <Panel className="p-0">
        <ul className="divide-y divide-border">
          {(data ?? []).map((a) => (
            <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3">
              <div>
                <Link href={`/admin/activities/${a.id}`} className="font-semibold underline">
                  {a.title_en || a.title_ta}
                </Link>
                <p className="text-xs text-charcoal">
                  {KIND[a.kind]} · {dateOnly.format(new Date(a.happened_on))}
                  {a.demo && " · demo"}
                </p>
              </div>
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-bold ${a.published ? "bg-leaf-green text-white" : "bg-silver/40"}`}
              >
                {a.published ? "Published" : "Draft"}
              </span>
            </li>
          ))}
          {!data?.length && (
            <li className="px-5 py-8 text-center text-charcoal">No activities yet.</li>
          )}
        </ul>
      </Panel>
    </div>
  );
}

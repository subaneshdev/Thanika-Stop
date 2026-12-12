import { NextResponse, type NextRequest } from "next/server";
import { checkStaff } from "@/lib/admin/auth";
import { csvCell, loadReport, parseRange } from "@/lib/admin/report";

export const dynamic = "force-dynamic";

/** CSV export of tickets in a date range (no names or phone numbers). */
export async function GET(req: NextRequest) {
  const r = await checkStaff(["super_admin", "coordinator"]);
  if (!r.ok)
    return NextResponse.json({ error: r.reason }, { status: r.reason === "forbidden" ? 403 : 401 });
  const range = parseRange(Object.fromEntries(req.nextUrl.searchParams));
  const rows = await loadReport(r.ctx, range);
  const head = [
    "ticket_no",
    "created_at",
    "category",
    "area",
    "street",
    "status",
    "urgency",
    "due_at",
    "resolved_at",
    "rating",
  ];
  const body = rows.map((x) =>
    [
      x.ticket_no,
      x.created_at,
      x.category,
      x.area,
      x.street,
      x.status,
      x.urgency,
      x.due_at,
      x.resolved_at,
      x.rating,
    ]
      .map(csvCell)
      .join(","),
  );
  return new NextResponse("﻿" + [head.join(","), ...body].join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="thanika-stop-${range.from}-to-${range.to}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}

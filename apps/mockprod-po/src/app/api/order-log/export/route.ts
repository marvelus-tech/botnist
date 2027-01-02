import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { DEMO_ORG_ID } from "@/lib/types";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();
  const { data: rows } = await admin
    .from("order_log_entries")
    .select("logged_at, row_json, purchase_order_id")
    .eq("org_id", DEMO_ORG_ID)
    .order("logged_at", { ascending: false });

  const sheetRows = (rows ?? []).map((r) => ({
    logged_at: r.logged_at,
    purchase_order_id: r.purchase_order_id,
    ...(typeof r.row_json === "object" && r.row_json !== null
      ? (r.row_json as Record<string, unknown>)
      : {}),
  }));

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(sheetRows);
  XLSX.utils.book_append_sheet(wb, ws, "Order log");
  const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;

  return new NextResponse(new Uint8Array(buf), {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="mockprod-order-log.xlsx"',
    },
  });
}
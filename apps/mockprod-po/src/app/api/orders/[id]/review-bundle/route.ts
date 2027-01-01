import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { fetchOrder } from "@/lib/data";
import type { DemoScenarioId } from "@/lib/demo-scenarios";
import { shouldRunDuplicateCheck } from "@/lib/demo-validation";
import type { ExtractedPo } from "@/lib/types";
import { DEMO_ORG_ID } from "@/lib/types";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const order = await fetchOrder(id);
  if (!order) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const admin = createAdminClient();
  const extracted = order.extracted_json as ExtractedPo | null;
  const scenario = extracted?._demo?.scenario as DemoScenarioId | undefined;

  const [{ data: parts }, { data: customers }, { data: dupes }] =
    await Promise.all([
      admin.from("parts").select("part_number, list_price").eq("org_id", DEMO_ORG_ID),
      admin.from("customers").select("name").eq("org_id", DEMO_ORG_ID),
      shouldRunDuplicateCheck(scenario) && order.po_number
        ? admin
            .from("purchase_orders")
            .select("id")
            .eq("org_id", DEMO_ORG_ID)
            .eq("po_number", order.po_number)
            .neq("id", id)
            .limit(1)
        : Promise.resolve({ data: null }),
    ]);

  return NextResponse.json({
    order,
    parts: parts ?? [],
    customers: customers ?? [],
    duplicateOfId: dupes?.[0]?.id ?? null,
  });
}
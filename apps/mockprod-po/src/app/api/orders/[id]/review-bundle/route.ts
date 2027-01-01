import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { fetchOrder } from "@/lib/data";
import type { DemoScenarioId } from "@/lib/demo-scenarios";
import { filterDuplicatePoMatches } from "@/lib/duplicate-po-match";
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
      shouldRunDuplicateCheck(scenario) && order.po_number && extracted?.customer_name
        ? admin
            .from("purchase_orders")
            .select("id, po_number, extracted_json, approved_json, status")
            .eq("org_id", DEMO_ORG_ID)
            .eq("po_number", order.po_number)
            .neq("id", id)
        : Promise.resolve({ data: null }),
    ]);

  const duplicateMatches =
    extracted?.customer_name && order.po_number
      ? filterDuplicatePoMatches(
          dupes ?? [],
          order.po_number,
          extracted.customer_name,
        )
      : [];
  const duplicateOfId = duplicateMatches[0]?.id ?? null;
  let duplicateContext: {
    existingOrderId: string;
    poNumber: string;
    customerName: string;
    salesOrderNumber: string;
    enteredAt: string | null;
  } | null = null;

  if (duplicateOfId) {
    const { data: existingPo } = await admin
      .from("purchase_orders")
      .select("po_number, approved_at, extracted_json, approved_json")
      .eq("id", duplicateOfId)
      .maybeSingle();
    const { data: so } = await admin
      .from("sales_orders")
      .select("order_number")
      .eq("purchase_order_id", duplicateOfId)
      .maybeSingle();
    const ex = (existingPo?.approved_json ??
      existingPo?.extracted_json) as ExtractedPo | null;
    duplicateContext = {
      existingOrderId: duplicateOfId,
      poNumber: existingPo?.po_number ?? extracted?.po_number ?? "—",
      customerName:
        ex?.customer_name ?? extracted?.customer_name ?? "Customer",
      salesOrderNumber:
        so?.order_number ?? `SO-${existingPo?.po_number ?? ""}`,
      enteredAt: existingPo?.approved_at ?? null,
    };
  }

  return NextResponse.json({
    order,
    parts: parts ?? [],
    customers: customers ?? [],
    duplicateOfId,
    duplicateContext,
  });
}
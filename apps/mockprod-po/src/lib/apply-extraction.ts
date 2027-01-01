import { createAdminClient } from "@/lib/supabase/admin";
import { logPipeline } from "@/lib/audit";
import type { ExtractedPo } from "@/lib/types";
import { DEMO_ORG_ID } from "@/lib/types";
import type { DemoScenarioId } from "@/lib/demo-scenarios";
import {
  isolateDemoValidationChips,
  shouldRunDuplicateCheck,
} from "@/lib/demo-validation";
import { dateColumnValue } from "@/lib/db-dates";
import { filterDuplicatePoMatches } from "@/lib/duplicate-po-match";
import { defaultEmailDraft, validatePurchaseOrder } from "@/lib/validation";

export async function applyExtractionToOrder(
  orderId: string,
  extracted: ExtractedPo,
  opts?: { aiReadMs?: number; pipelineMessage?: string },
) {
  const admin = createAdminClient();
  const scenario = extracted._demo?.scenario as DemoScenarioId | undefined;

  const [{ data: parts }, { data: customers }, dupesResult] = await Promise.all([
    admin
      .from("parts")
      .select("part_number, list_price")
      .eq("org_id", DEMO_ORG_ID),
    admin.from("customers").select("id, name").eq("org_id", DEMO_ORG_ID),
    shouldRunDuplicateCheck(scenario)
      ? admin
          .from("purchase_orders")
          .select("id, status, po_number, extracted_json, approved_json")
          .eq("org_id", DEMO_ORG_ID)
          .eq("po_number", extracted.po_number)
          .neq("id", orderId)
      : Promise.resolve({ data: [] as { id: string; status: string }[] }),
  ]);

  const dupes = filterDuplicatePoMatches(
    dupesResult.data ?? [],
    extracted.po_number,
    extracted.customer_name,
  );

  const chips = isolateDemoValidationChips(
    validatePurchaseOrder(extracted, parts ?? [], customers ?? [], {
      duplicateMatches: dupes,
    }),
    scenario,
  );

  const matchedCustomer = (customers ?? []).find(
    (c) =>
      c.name.trim().toLowerCase() ===
      extracted.customer_name.trim().toLowerCase(),
  );

  await admin.from("purchase_order_lines").delete().eq("purchase_order_id", orderId);

  if (extracted.lines?.length) {
    await admin.from("purchase_order_lines").insert(
      extracted.lines.map((line, idx) => ({
        purchase_order_id: orderId,
        line_no: idx + 1,
        part_number: line.part_number,
        description: line.description,
        quantity: line.quantity,
        unit: line.unit ?? "EA",
        unit_price: line.unit_price,
        line_total: line.line_total,
      })),
    );
  }

  const aiReadMs = opts?.aiReadMs ?? 2400;

  const { error: updateError } = await admin
    .from("purchase_orders")
    .update({
      status: "needs_review",
      po_number: extracted.po_number,
      po_date: dateColumnValue(extracted.po_date),
      customer_id: matchedCustomer?.id ?? null,
      buyer_name: extracted.buyer_name,
      buyer_email: extracted.buyer_email,
      bill_to: extracted.bill_to,
      ship_to: extracted.ship_to,
      requested_ship_date: dateColumnValue(extracted.requested_ship_date),
      subtotal: extracted.subtotal,
      tax: extracted.tax,
      freight: extracted.freight,
      total: extracted.total,
      extracted_json: extracted,
      validation_json: chips,
      email_draft: defaultEmailDraft(extracted),
      ai_read_ms: aiReadMs,
      token_input: 0,
      token_output: 0,
    })
    .eq("id", orderId);
  if (updateError) {
    throw new Error(updateError.message);
  }

  await logPipeline(
    orderId,
    "ai_read",
    "complete",
    opts?.pipelineMessage ?? `Read complete in ${aiReadMs}ms`,
    true,
  );
  await logPipeline(orderId, "checkpoint", "waiting", "Needs your review");

  return { chips, matchedCustomerId: matchedCustomer?.id ?? null };
}
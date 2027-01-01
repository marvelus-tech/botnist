import { readFile } from "node:fs/promises";
import path from "node:path";
import { applyExtractionToOrder } from "@/lib/apply-extraction";
import {
  duplicateSeedExtracted,
  DUPLICATE_SEED_PO_NUMBER,
} from "@/lib/demo-fixtures";
import {
  customerNameFromStoredPo,
  filterDuplicatePoMatches,
  normalizeCustomerName,
} from "@/lib/duplicate-po-match";
import { SAMPLE_PDF_FILENAME } from "@/lib/demo-scenarios";
import { createAdminClient } from "@/lib/supabase/admin";
import { logPipeline } from "@/lib/audit";
import { DEMO_ORG_ID } from "@/lib/types";

/** Ensures a completed PO exists so the duplicate scenario has something to collide with. */
export async function ensureDuplicateSeedOrder(userId: string) {
  const admin = createAdminClient();
  const extracted = duplicateSeedExtracted();
  const customerKey = normalizeCustomerName(extracted.customer_name);

  const { data: samePoRows } = await admin
    .from("purchase_orders")
    .select("id, status, po_number, extracted_json, approved_json")
    .eq("org_id", DEMO_ORG_ID)
    .eq("po_number", DUPLICATE_SEED_PO_NUMBER)
    .eq("status", "done");

  const matching = filterDuplicatePoMatches(
    samePoRows ?? [],
    DUPLICATE_SEED_PO_NUMBER,
    extracted.customer_name,
  );
  if (matching[0]) return matching[0].id;

  for (const row of samePoRows ?? []) {
    const rowCustomer = normalizeCustomerName(
      customerNameFromStoredPo(row.extracted_json, row.approved_json),
    );
    if (rowCustomer && rowCustomer !== customerKey) {
      await admin.from("sales_orders").delete().eq("purchase_order_id", row.id);
      await admin.from("purchase_orders").delete().eq("id", row.id);
    }
  }

  const poId = crypto.randomUUID();
  const pdfName = "mockprod-midwest-fabrication-po-7721.pdf";
  const pdfPath = path.join(
    process.cwd(),
    "seed-assets/sample-pos",
    pdfName,
  );
  let buffer: Buffer;
  try {
    buffer = await readFile(pdfPath);
  } catch {
    buffer = await readFile(
      path.join(process.cwd(), "seed-assets/sample-pos", SAMPLE_PDF_FILENAME),
    );
  }

  const storagePath = `${DEMO_ORG_ID}/demo-seed/${poId}/${pdfName}`;
  await admin.storage.from("po-pdfs").upload(storagePath, buffer, {
    contentType: "application/pdf",
    upsert: true,
  });

  await admin.from("purchase_orders").insert({
    id: poId,
    org_id: DEMO_ORG_ID,
    status: "reading",
    pdf_storage_path: storagePath,
    uploaded_by: userId,
  });

  await applyExtractionToOrder(poId, extracted, {
    pipelineMessage: "Seed order for duplicate demo",
  });

  const { data: customer } = await admin
    .from("customers")
    .select("id")
    .eq("org_id", DEMO_ORG_ID)
    .eq("name", extracted.customer_name)
    .maybeSingle();

  await admin
    .from("purchase_orders")
    .update({
      status: "done",
      approved_json: extracted,
      approved_by: userId,
      approved_at: new Date().toISOString(),
      completed_at: new Date().toISOString(),
      customer_id: customer?.id ?? null,
    })
    .eq("id", poId);

  if (customer?.id) {
    await admin.from("sales_orders").insert({
      org_id: DEMO_ORG_ID,
      purchase_order_id: poId,
      order_number: `SO-${extracted.po_number}`,
      customer_id: customer.id,
      total: extracted.total,
      status: "Open",
    });
  }

  await logPipeline(
    poId,
    "done",
    "complete",
    "Seed sales order for duplicate PO demo",
    true,
  );

  return poId;
}
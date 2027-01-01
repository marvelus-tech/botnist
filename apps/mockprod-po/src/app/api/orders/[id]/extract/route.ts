import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { extractPoFromPdf } from "@/lib/xai-extract";
import { dateColumnValue } from "@/lib/db-dates";
import { filterDuplicatePoMatches } from "@/lib/duplicate-po-match";
import { validatePurchaseOrder, defaultEmailDraft } from "@/lib/validation";
import { logActivity, logPipeline } from "@/lib/audit";
import type { ExtractedPo } from "@/lib/types";
import { DEMO_ORG_ID } from "@/lib/types";

type Params = { params: Promise<{ id: string }> };

export async function POST(_request: Request, { params }: Params) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();
  const { data: po, error: poError } = await admin
    .from("purchase_orders")
    .select("*")
    .eq("id", id)
    .eq("org_id", DEMO_ORG_ID)
    .single();

  if (poError || !po?.pdf_storage_path) {
    return NextResponse.json({ error: "PO not found" }, { status: 404 });
  }

  if (po.status !== "reading" && po.status !== "failed") {
    return NextResponse.json({ ok: true, status: po.status });
  }

  await logPipeline(id, "ai_read", "running", "Reading the purchase order…");

  const { data: fileData, error: dlError } = await admin.storage
    .from("po-pdfs")
    .download(po.pdf_storage_path);

  if (dlError || !fileData) {
    await admin
      .from("purchase_orders")
      .update({ status: "failed" })
      .eq("id", id);
    return NextResponse.json({ error: dlError?.message }, { status: 500 });
  }

  const pdfBytes = Buffer.from(await fileData.arrayBuffer());

  let extracted: ExtractedPo;
  let aiReadMs: number;
  let tokenInput: number;
  let tokenOutput: number;

  try {
    const result = await extractPoFromPdf(pdfBytes);
    extracted = result.data;
    aiReadMs = result.aiReadMs;
    tokenInput = result.tokenInput;
    tokenOutput = result.tokenOutput;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Extraction failed";
    await admin.from("purchase_orders").update({ status: "failed" }).eq("id", id);
    await logPipeline(id, "ai_read", "failed", message, true);
    return NextResponse.json({ error: message }, { status: 500 });
  }

  const [{ data: parts }, { data: customers }] = await Promise.all([
    admin.from("parts").select("part_number, list_price").eq("org_id", DEMO_ORG_ID),
    admin.from("customers").select("id, name").eq("org_id", DEMO_ORG_ID),
  ]);

  const { data: dupes } = await admin
    .from("purchase_orders")
    .select("id, status, po_number, extracted_json, approved_json")
    .eq("org_id", DEMO_ORG_ID)
    .eq("po_number", extracted.po_number)
    .neq("id", id);

  const chips = validatePurchaseOrder(extracted, parts ?? [], customers ?? [], {
    duplicateMatches: filterDuplicatePoMatches(
      dupes ?? [],
      extracted.po_number,
      extracted.customer_name,
    ),
  });

  const matchedCustomer = (customers ?? []).find(
    (c) =>
      c.name.trim().toLowerCase() ===
      extracted.customer_name.trim().toLowerCase(),
  );

  await admin.from("purchase_order_lines").delete().eq("purchase_order_id", id);

  if (extracted.lines?.length) {
    await admin.from("purchase_order_lines").insert(
      extracted.lines.map((line, idx) => ({
        purchase_order_id: id,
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

  await admin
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
      token_input: tokenInput,
      token_output: tokenOutput,
    })
    .eq("id", id);

  await logActivity(user.id, "po_extract", "purchase_order", id, {
    aiReadMs,
    tokenInput,
    tokenOutput,
  });
  await logPipeline(
    id,
    "ai_read",
    "complete",
    `Read complete in ${aiReadMs}ms`,
    true,
  );
  await logPipeline(id, "checkpoint", "waiting", "Needs your review");

  return NextResponse.json({
    status: "needs_review",
    validation: chips,
    aiReadMs,
    tokenInput,
    tokenOutput,
  });
}
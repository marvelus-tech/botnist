import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { logActivity, logPipeline } from "@/lib/audit";
import { sendDemoEmail } from "@/lib/resend-email";
import type { ExtractedPo } from "@/lib/types";
import { DEMO_ORG_ID } from "@/lib/types";

type Params = { params: Promise<{ id: string }> };

const WRITE_STEPS = [
  { key: "erp", label: "ERP sales order" },
  { key: "crm", label: "CRM customer" },
  { key: "folder", label: "Customer folder" },
  { key: "log", label: "Order log" },
  { key: "email", label: "Confirmation email" },
] as const;

export async function POST(request: Request, { params }: Params) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as {
    approved: ExtractedPo;
    emailDraft: string;
  };

  const admin = createAdminClient();
  const { data: po, error: poError } = await admin
    .from("purchase_orders")
    .select("*")
    .eq("id", id)
    .eq("org_id", DEMO_ORG_ID)
    .single();

  if (poError || !po) {
    return NextResponse.json({ error: "PO not found" }, { status: 404 });
  }

  if (po.status !== "needs_review") {
    return NextResponse.json(
      { error: "PO is not ready for approval" },
      { status: 400 },
    );
  }

  const approvedAt = new Date();
  await admin
    .from("purchase_orders")
    .update({
      status: "writing",
      approved_json: body.approved,
      email_draft: body.emailDraft,
      approved_by: user.id,
      approved_at: approvedAt.toISOString(),
    })
    .eq("id", id);

  await logActivity(user.id, "po_approve", "purchase_order", id);
  await logPipeline(id, "approve", "complete", "Operator approved", true);

  let customerId = po.customer_id as string | null;

  // CRM
  await logPipeline(id, "write_crm", "running", "Filing to CRM…");
  if (!customerId) {
    const code =
      body.approved.customer_name
        .replace(/[^a-zA-Z0-9]/g, "")
        .slice(0, 6)
        .toUpperCase() || "NEW";
    const { data: created } = await admin
      .from("customers")
      .insert({
        org_id: DEMO_ORG_ID,
        name: body.approved.customer_name,
        code,
      })
      .select("id")
      .single();
    customerId = created?.id ?? null;
  }
  if (!customerId) {
    await admin.from("purchase_orders").update({ status: "failed" }).eq("id", id);
    return NextResponse.json(
      { error: "Could not resolve customer for ERP write" },
      { status: 500 },
    );
  }

  if (customerId && body.approved.buyer_email) {
    const { data: existingContact } = await admin
      .from("contacts")
      .select("id")
      .eq("customer_id", customerId)
      .eq("email", body.approved.buyer_email)
      .maybeSingle();
    if (!existingContact) {
      await admin.from("contacts").insert({
        customer_id: customerId,
        name: body.approved.buyer_name,
        email: body.approved.buyer_email,
        role: "buyer",
      });
    }
  }
  await logPipeline(id, "write_crm", "complete", "CRM updated", true);

  // ERP
  await logPipeline(id, "write_erp", "running", "Filing to ERP…");
  const orderNumber = `SO-${body.approved.po_number}`;
  const { data: so } = await admin
    .from("sales_orders")
    .insert({
      org_id: DEMO_ORG_ID,
      purchase_order_id: id,
      order_number: orderNumber,
      customer_id: customerId!,
      total: body.approved.total,
      status: "Open",
    })
    .select("id")
    .single();

  if (so && body.approved.lines?.length) {
    await admin.from("sales_order_lines").insert(
      body.approved.lines.map((line) => ({
        sales_order_id: so.id,
        part_number: line.part_number,
        quantity: line.quantity,
        unit_price: line.unit_price,
        line_total: line.line_total,
      })),
    );
  }
  await logPipeline(id, "write_erp", "complete", `ERP ${orderNumber}`, true);

  // Folder
  await logPipeline(id, "write_folder", "running", "Saving customer folder…");
  const folderBase = `${DEMO_ORG_ID}/customers/${customerId}/orders/${id}`;
  const snapshotPath = `${folderBase}/approved_snapshot.json`;
  if (po.pdf_storage_path) {
    const { data: pdfBlob } = await admin.storage
      .from("po-pdfs")
      .download(po.pdf_storage_path);
    if (pdfBlob) {
      await admin.storage
        .from("customer-folders")
        .upload(`${folderBase}/purchase_order.pdf`, pdfBlob, {
          contentType: "application/pdf",
          upsert: true,
        });
    }
  }
  await admin.storage
    .from("customer-folders")
    .upload(snapshotPath, JSON.stringify(body.approved, null, 2), {
      contentType: "application/json",
      upsert: true,
    });
  await admin
    .from("purchase_orders")
    .update({ folder_storage_path: folderBase, customer_id: customerId })
    .eq("id", id);
  await logPipeline(id, "write_folder", "complete", "Folder saved", true);

  // Order log
  await logPipeline(id, "write_log", "running", "Writing order log…");
  const rowJson = {
    po_number: body.approved.po_number,
    customer: body.approved.customer_name,
    total: body.approved.total,
    ship_date: body.approved.requested_ship_date,
    approved_at: approvedAt.toISOString(),
  };
  await admin.from("order_log_entries").insert({
    org_id: DEMO_ORG_ID,
    purchase_order_id: id,
    row_json: rowJson,
  });
  await logPipeline(id, "write_log", "complete", "Order log row added", true);

  // Email
  await logPipeline(id, "write_email", "running", "Sending confirmation…");
  const intendedTo = body.approved.buyer_email || "unknown@example.com";
  let resendId: string | null = null;
  let redirectedTo = process.env.DEMO_EMAIL_TO ?? intendedTo;
  try {
    const sent = await sendDemoEmail({
      intendedTo,
      subject: `PO ${body.approved.po_number} received`,
      body: body.emailDraft,
    });
    resendId = sent.resendId;
    redirectedTo = sent.redirectedTo;
  } catch (e) {
    await logPipeline(
      id,
      "write_email",
      "warn",
      e instanceof Error ? e.message : "Email skipped",
      true,
    );
  }

  await admin.from("emails_outbox").insert({
    org_id: DEMO_ORG_ID,
    purchase_order_id: id,
    to_address: intendedTo,
    subject: `PO ${body.approved.po_number} received`,
    body: body.emailDraft,
    resend_id: resendId,
    sent_at: new Date().toISOString(),
    demo_redirected_to: redirectedTo,
  });
  await logPipeline(id, "write_email", "complete", `Sent (demo → ${redirectedTo})`, true);

  const completedAt = new Date().toISOString();
  await admin
    .from("purchase_orders")
    .update({ status: "done", completed_at: completedAt })
    .eq("id", id);
  await logPipeline(id, "done", "complete", "All systems updated", true);

  const uploadMs = new Date(completedAt).getTime() - new Date(po.uploaded_at).getTime();

  return NextResponse.json({
    status: "done",
    salesOrderId: so?.id,
    customerId,
    steps: WRITE_STEPS.map((s) => s.key),
    receipt: {
      totalDurationMs: uploadMs,
      aiReadMs: po.ai_read_ms,
      tokenInput: po.token_input,
      tokenOutput: po.token_output,
      approvedAt: approvedAt.toISOString(),
    },
  });
}
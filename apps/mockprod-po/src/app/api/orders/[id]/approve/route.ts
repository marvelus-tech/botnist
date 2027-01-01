import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { logActivity, logPipeline } from "@/lib/audit";
import { sendDemoEmail } from "@/lib/resend-email";
import type { ExtractedPo } from "@/lib/types";
import { DEMO_ORG_ID } from "@/lib/types";
import type { DemoScenarioId } from "@/lib/demo-scenarios";
import { isolateDemoValidationChips, shouldRunDuplicateCheck } from "@/lib/demo-validation";
import { approvalBlocked, validatePurchaseOrder } from "@/lib/validation";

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
    retryErp?: boolean;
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

  const retryErp = Boolean(body.retryErp);
  const canApprove =
    po.status === "needs_review" || (po.status === "failed" && retryErp);

  if (!canApprove) {
    return NextResponse.json(
      { error: "PO is not ready for approval" },
      { status: 400 },
    );
  }

  const scenario = body.approved._demo?.scenario as DemoScenarioId | undefined;

  const [{ data: parts }, { data: customers }, dupesResult] = await Promise.all([
    admin
      .from("parts")
      .select("part_number, list_price")
      .eq("org_id", DEMO_ORG_ID),
    admin.from("customers").select("id, name").eq("org_id", DEMO_ORG_ID),
    shouldRunDuplicateCheck(scenario)
      ? admin
          .from("purchase_orders")
          .select("id, status")
          .eq("org_id", DEMO_ORG_ID)
          .eq("po_number", body.approved.po_number)
          .neq("id", id)
      : Promise.resolve({ data: [] as { id: string; status: string }[] }),
  ]);

  const chips = isolateDemoValidationChips(
    validatePurchaseOrder(body.approved, parts ?? [], customers ?? [], {
      duplicateMatches: dupesResult.data ?? [],
    }),
    scenario,
  );

  if (!retryErp && approvalBlocked(chips)) {
    return NextResponse.json(
      {
        error: "Resolve failing checks before approval.",
        validation: chips,
      },
      { status: 400 },
    );
  }

  const approvedAt = po.approved_at
    ? new Date(po.approved_at)
    : new Date();

  if (!retryErp) {
    await admin
      .from("purchase_orders")
      .update({
        status: "writing",
        approved_json: body.approved,
        email_draft: body.emailDraft,
        approved_by: user.id,
        approved_at: approvedAt.toISOString(),
        validation_json: chips,
      })
      .eq("id", id);

    await logActivity(user.id, "po_approve", "purchase_order", id);
    await logPipeline(id, "approve", "complete", "Operator approved", true);
  } else {
    await admin
      .from("purchase_orders")
      .update({
        status: "writing",
        approved_json: body.approved,
        email_draft: body.emailDraft,
        validation_json: chips,
      })
      .eq("id", id);
    await logPipeline(id, "approve", "complete", "Retry ERP save", true);
  }

  let customerId = po.customer_id as string | null;

  const { data: existingSo } = await admin
    .from("sales_orders")
    .select("id, order_number")
    .eq("purchase_order_id", id)
    .maybeSingle();

  if (!retryErp) {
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
  } else if (!customerId) {
    const matched = (
      customers as { id: string; name: string }[] | null
    )?.find(
      (c) =>
        c.name.trim().toLowerCase() ===
        body.approved.customer_name.trim().toLowerCase(),
    );
    customerId = matched?.id ?? (po.customer_id as string | null);
  }

  await logPipeline(id, "write_erp", "running", "Filing to ERP…");

  const simulateFail =
    body.approved._demo?.simulateErpFail &&
    !body.approved._demo?.erpFailConsumed &&
    !retryErp;

  if (simulateFail) {
    await logPipeline(
      id,
      "write_erp",
      "failed",
      "ERP connection timed out after approval",
      true,
    );
    await admin.from("purchase_orders").update({ status: "failed" }).eq("id", id);
    return NextResponse.json(
      {
        error: "erp_timeout",
        message:
          "Not saved to the ERP. Your approved order is held here until you retry or send it to review.",
        held: true,
      },
      { status: 503 },
    );
  }

  const orderNumber =
    existingSo?.order_number ?? `SO-${body.approved.po_number}`;
  let soId = existingSo?.id;

  if (!existingSo && customerId) {
    const { data: so, error: soError } = await admin
      .from("sales_orders")
      .insert({
        org_id: DEMO_ORG_ID,
        purchase_order_id: id,
        order_number: orderNumber,
        customer_id: customerId,
        total: body.approved.total,
        status: "Open",
      })
      .select("id")
      .single();

    if (soError) {
      await logPipeline(id, "write_erp", "failed", soError.message, true);
      await admin.from("purchase_orders").update({ status: "failed" }).eq("id", id);
      return NextResponse.json({ error: soError.message }, { status: 500 });
    }
    soId = so?.id;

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
  }

  await logPipeline(
    id,
    "write_erp",
    "complete",
    existingSo ? `ERP already had ${orderNumber} (retry)` : `ERP ${orderNumber}`,
    true,
  );

  const runPostErp = !retryErp || !po.folder_storage_path;

  if (runPostErp) {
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
    await logPipeline(
      id,
      "write_email",
      "complete",
      `Sent (demo → ${redirectedTo})`,
      true,
    );
  }

  const clearedDemo: ExtractedPo = {
    ...body.approved,
    _demo: {
      ...body.approved._demo,
      simulateErpFail: false,
      erpFailConsumed: true,
    },
  };

  const completedAt = new Date().toISOString();
  await admin
    .from("purchase_orders")
    .update({
      status: "done",
      completed_at: completedAt,
      approved_json: clearedDemo,
    })
    .eq("id", id);
  await logPipeline(id, "done", "complete", "All systems updated", true);

  const uploadMs =
    new Date(completedAt).getTime() - new Date(po.uploaded_at).getTime();

  return NextResponse.json({
    status: "done",
    salesOrderId: soId,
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
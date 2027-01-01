import { logActivity, logPipeline } from "@/lib/audit";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendDemoEmail } from "@/lib/resend-email";
import type { ExtractedPo, ValidationChip } from "@/lib/types";
import { DEMO_ORG_ID } from "@/lib/types";
import type { DemoScenarioId } from "@/lib/demo-scenarios";
import { isolateDemoValidationChips, shouldRunDuplicateCheck } from "@/lib/demo-validation";
import { filterDuplicatePoMatches } from "@/lib/duplicate-po-match";
import { approvalBlocked, validatePurchaseOrder } from "@/lib/validation";

export type ApprovePurchaseOrderInput = {
  orderId: string;
  userId: string;
  approved: ExtractedPo;
  emailDraft: string;
  retryErp?: boolean;
};

export type ApprovePurchaseOrderResult =
  | { ok: true; status: "done"; salesOrderId?: string; customerId: string | null }
  | { ok: false; code: "not_found" | "not_ready" | "validation" | "erp_timeout" | "server"; message: string; validation?: ValidationChip[]; held?: boolean };

export async function approvePurchaseOrder(
  input: ApprovePurchaseOrderInput,
): Promise<ApprovePurchaseOrderResult> {
  const { orderId: id, userId, approved, emailDraft } = input;
  const retryErp = Boolean(input.retryErp);
  const admin = createAdminClient();
  const { data: po, error: poError } = await admin
    .from("purchase_orders")
    .select("*")
    .eq("id", id)
    .eq("org_id", DEMO_ORG_ID)
    .single();

  if (poError || !po) {
    return { ok: false, code: "not_found", message: "PO not found" };
  }

  const canApprove =
    po.status === "needs_review" || (po.status === "failed" && retryErp);

  if (!canApprove) {
    return { ok: false, code: "not_ready", message: "PO is not ready for approval" };
  }

  const scenario = approved._demo?.scenario as DemoScenarioId | undefined;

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
          .eq("po_number", approved.po_number)
          .neq("id", id)
      : Promise.resolve({ data: [] as { id: string; status: string }[] }),
  ]);

  const duplicateMatches = filterDuplicatePoMatches(
    dupesResult.data ?? [],
    approved.po_number,
    approved.customer_name,
  );

  let chips = isolateDemoValidationChips(
    validatePurchaseOrder(approved, parts ?? [], customers ?? [], {
      duplicateMatches,
    }),
    scenario,
  );

  const duplicateOverrideReason = approved._demo?.duplicateOverrideReason?.trim();
  if (duplicateOverrideReason) {
    chips = chips.map((c) =>
      c.id === "DUPLICATE" ? { ...c, status: "pass" as const, detail: duplicateOverrideReason } : c,
    );
    await logActivity(userId, "duplicate_override", "purchase_order", id, {
      reason: duplicateOverrideReason,
    });
  }

  if (!retryErp && approvalBlocked(chips)) {
    return {
      ok: false,
      code: "validation",
      message: "Resolve failing checks before approval.",
      validation: chips,
    };
  }

  const approvedAt = po.approved_at ? new Date(po.approved_at) : new Date();

  if (!retryErp) {
    await admin
      .from("purchase_orders")
      .update({
        status: "writing",
        approved_json: approved,
        email_draft: emailDraft,
        approved_by: userId,
        approved_at: approvedAt.toISOString(),
        validation_json: chips,
      })
      .eq("id", id);

    await logActivity(userId, "po_approve", "purchase_order", id);
    await logPipeline(id, "approve", "complete", "Operator approved", true);
  } else {
    await admin
      .from("purchase_orders")
      .update({
        status: "writing",
        approved_json: approved,
        email_draft: emailDraft,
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
        approved.customer_name
          .replace(/[^a-zA-Z0-9]/g, "")
          .slice(0, 6)
          .toUpperCase() || "NEW";
      const { data: created } = await admin
        .from("customers")
        .insert({
          org_id: DEMO_ORG_ID,
          name: approved.customer_name,
          code,
        })
        .select("id")
        .single();
      customerId = created?.id ?? null;
    }
    if (!customerId) {
      await admin.from("purchase_orders").update({ status: "failed" }).eq("id", id);
      return {
        ok: false,
        code: "server",
        message: "Could not resolve customer for ERP write",
      };
    }

    if (customerId && approved.buyer_email) {
      const { data: existingContact } = await admin
        .from("contacts")
        .select("id")
        .eq("customer_id", customerId)
        .eq("email", approved.buyer_email)
        .maybeSingle();
      if (!existingContact) {
        await admin.from("contacts").insert({
          customer_id: customerId,
          name: approved.buyer_name,
          email: approved.buyer_email,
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
        approved.customer_name.trim().toLowerCase(),
    );
    customerId = matched?.id ?? (po.customer_id as string | null);
  }

  await logPipeline(id, "write_erp", "running", "Filing to ERP…");

  const simulateFail =
    approved._demo?.simulateErpFail &&
    !approved._demo?.erpFailConsumed &&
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
    return {
      ok: false,
      code: "erp_timeout",
      message:
        "Not saved to the ERP. Your approved order is held here until you retry or send it to review.",
      held: true,
    };
  }

  const orderNumber =
    existingSo?.order_number ?? `SO-${approved.po_number}`;
  let soId = existingSo?.id;

  if (!existingSo && customerId) {
    const { data: so, error: soError } = await admin
      .from("sales_orders")
      .insert({
        org_id: DEMO_ORG_ID,
        purchase_order_id: id,
        order_number: orderNumber,
        customer_id: customerId,
        total: approved.total,
        status: "Open",
      })
      .select("id")
      .single();

    if (soError) {
      await logPipeline(id, "write_erp", "failed", soError.message, true);
      await admin.from("purchase_orders").update({ status: "failed" }).eq("id", id);
      return { ok: false, code: "server", message: soError.message };
    }
    soId = so?.id;

    if (so && approved.lines?.length) {
      await admin.from("sales_order_lines").insert(
        approved.lines.map((line) => ({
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
      .upload(snapshotPath, JSON.stringify(approved, null, 2), {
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
      po_number: approved.po_number,
      customer: approved.customer_name,
      total: approved.total,
      ship_date: approved.requested_ship_date,
      approved_at: approvedAt.toISOString(),
    };
    await admin.from("order_log_entries").insert({
      org_id: DEMO_ORG_ID,
      purchase_order_id: id,
      row_json: rowJson,
    });
    await logPipeline(id, "write_log", "complete", "Order log row added", true);

    await logPipeline(id, "write_email", "running", "Sending confirmation…");
    const intendedTo = approved.buyer_email || "unknown@example.com";
    let resendId: string | null = null;
    let redirectedTo = process.env.DEMO_EMAIL_TO ?? intendedTo;
    try {
      const sent = await sendDemoEmail({
        intendedTo,
        subject: `PO ${approved.po_number} received`,
        body: emailDraft,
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
      subject: `PO ${approved.po_number} received`,
      body: emailDraft,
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
    ...approved,
    _demo: {
      ...approved._demo,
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

  return {
    ok: true,
    status: "done",
    salesOrderId: soId,
    customerId,
  };
}
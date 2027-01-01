import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { confirmationEmailDraft } from "@/lib/email-drafts";
import { fetchOrder } from "@/lib/data";
import type { ExtractedPo } from "@/lib/types";
import { DEMO_ORG_ID } from "@/lib/types";

export async function GET(request: Request) {
  const orderId = new URL(request.url).searchParams.get("orderId");
  if (!orderId) {
    return NextResponse.json({ error: "orderId required" }, { status: 400 });
  }
  const admin = createAdminClient();
  const { data } = await admin
    .from("emails_outbox")
    .select("to_address, subject, body, sent_at")
    .eq("org_id", DEMO_ORG_ID)
    .eq("purchase_order_id", orderId)
    .order("sent_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (data) {
    return NextResponse.json({
      to: data.to_address,
      subject: data.subject,
      body: data.body,
      status: data.sent_at ? "Sent after approval" : "Queued",
    });
  }

  const order = await fetchOrder(orderId);
  const extracted = (order?.approved_json ??
    order?.extracted_json) as ExtractedPo | null;
  if (order && extracted) {
    const draft = confirmationEmailDraft(extracted);
    return NextResponse.json({
      to: draft.to,
      subject: draft.subject,
      body: order.email_draft?.trim() || draft.body,
      status: order.status === "done" ? "Sent after approval" : "Draft",
    });
  }

  return NextResponse.json({
    to: null,
    subject: null,
    body: null,
    status: null,
  });
}
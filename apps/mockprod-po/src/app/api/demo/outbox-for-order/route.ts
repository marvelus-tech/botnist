import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { DEMO_ORG_ID } from "@/lib/types";

export async function GET(request: Request) {
  const orderId = new URL(request.url).searchParams.get("orderId");
  if (!orderId) {
    return NextResponse.json({ error: "orderId required" }, { status: 400 });
  }
  const admin = createAdminClient();
  const { data } = await admin
    .from("emails_outbox")
    .select("subject, body")
    .eq("org_id", DEMO_ORG_ID)
    .eq("purchase_order_id", orderId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return NextResponse.json({
    subject: data?.subject ?? null,
    body: data?.body ?? null,
  });
}
import { createAdminClient } from "@/lib/supabase/admin";
import { DEMO_ORG_ID, type PurchaseOrderRow } from "@/lib/types";

export async function fetchOrder(id: string) {
  const admin = createAdminClient();
  const { data } = await admin
    .from("purchase_orders")
    .select("*")
    .eq("id", id)
    .eq("org_id", DEMO_ORG_ID)
    .single();
  return data as PurchaseOrderRow | null;
}

export async function fetchLatestOrder() {
  const admin = createAdminClient();
  const { data } = await admin
    .from("purchase_orders")
    .select("*")
    .eq("org_id", DEMO_ORG_ID)
    .order("uploaded_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return data as PurchaseOrderRow | null;
}

export async function fetchLatestDoneOrder() {
  const admin = createAdminClient();
  const { data } = await admin
    .from("purchase_orders")
    .select("*")
    .eq("org_id", DEMO_ORG_ID)
    .eq("status", "done")
    .order("completed_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return data as PurchaseOrderRow | null;
}

export async function fetchPipelineLogs(purchaseOrderId: string) {
  const admin = createAdminClient();
  const { data } = await admin
    .from("pipeline_runs")
    .select("step, message, started_at, finished_at, status")
    .eq("purchase_order_id", purchaseOrderId)
    .order("started_at", { ascending: true });
  return data ?? [];
}
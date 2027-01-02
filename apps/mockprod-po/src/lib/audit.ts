import { createAdminClient } from "@/lib/supabase/admin";
import { DEMO_ORG_ID } from "@/lib/types";

export async function logActivity(
  actorId: string | null,
  action: string,
  entityType?: string,
  entityId?: string,
  meta?: Record<string, unknown>,
) {
  const admin = createAdminClient();
  await admin.from("activity_log").insert({
    org_id: DEMO_ORG_ID,
    actor_id: actorId,
    action,
    entity_type: entityType,
    entity_id: entityId,
    meta_json: meta ?? null,
  });
}

export async function logPipeline(
  purchaseOrderId: string,
  step: string,
  status: string,
  message?: string,
  finished = false,
) {
  const admin = createAdminClient();
  await admin.from("pipeline_runs").insert({
    purchase_order_id: purchaseOrderId,
    step,
    status,
    message: message ?? null,
    finished_at: finished ? new Date().toISOString() : null,
  });
}
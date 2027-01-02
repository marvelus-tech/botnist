import { createAdminClient } from "@/lib/supabase/admin";
import { defaultEmailDraft } from "@/lib/validation";
import { extractedForSample } from "@/lib/demo-samples";
import type { ExtractedPo } from "@/lib/types";
import { approvePurchaseOrder } from "@/lib/demo-approve-order";
import { startDemoPurchaseOrder } from "@/lib/demo-start-order";
import { fetchLatestDoneOrder } from "@/lib/data";

/** Latest fully posted demo order for pipeline backdrop. */
export async function resolveShowcaseOrderId(
  userId: string,
): Promise<string | null> {
  const latest = await fetchLatestDoneOrder();
  if (latest) return latest.id;
  return seedShowcaseDoneOrder(userId);
}

/** After reset: always leave one completed Midwest PO on the pipeline. */
export async function seedShowcaseDoneOrder(userId: string): Promise<string> {
  const { id } = await startDemoPurchaseOrder(userId, {
    sampleId: "midwest-clean",
    scenario: "happy",
  });
  const admin = createAdminClient();
  const { data: row } = await admin
    .from("purchase_orders")
    .select("extracted_json, email_draft")
    .eq("id", id)
    .single();
  const extracted = (row?.extracted_json ?? extractedForSample("midwest-clean")) as ExtractedPo;
  const showcaseExtracted: ExtractedPo = {
    ...extracted,
    _demo: { ...extracted._demo, showcase: true },
  };
  const emailDraft = row?.email_draft ?? defaultEmailDraft(showcaseExtracted);
  const result = await approvePurchaseOrder({
    orderId: id,
    userId,
    approved: showcaseExtracted,
    emailDraft,
  });
  if (!result.ok) {
    throw new Error(result.message);
  }
  return id;
}
import { ReviewClient } from "@/components/ReviewClient";
import { createAdminClient } from "@/lib/supabase/admin";
import { fetchOrder } from "@/lib/data";
import type { DemoScenarioId } from "@/lib/demo-scenarios";
import { shouldRunDuplicateCheck } from "@/lib/demo-validation";
import type { ExtractedPo } from "@/lib/types";
import { DEMO_ORG_ID } from "@/lib/types";
import { notFound } from "next/navigation";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ demo?: string; embed?: string }>;
};

export default async function ReviewPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { demo, embed } = await searchParams;
  const pipelineHome = demo === "1" && embed === "pipeline";
  const order = await fetchOrder(id);
  if (!order) notFound();

  const admin = createAdminClient();
  const extracted = order.extracted_json as ExtractedPo | null;
  const scenario = extracted?._demo?.scenario as DemoScenarioId | undefined;

  const [{ data: parts }, { data: customers }, { data: dupes }] =
    await Promise.all([
      admin.from("parts").select("part_number, list_price").eq("org_id", DEMO_ORG_ID),
      admin.from("customers").select("name").eq("org_id", DEMO_ORG_ID),
      shouldRunDuplicateCheck(scenario) && order.po_number
        ? admin
            .from("purchase_orders")
            .select("id")
            .eq("org_id", DEMO_ORG_ID)
            .eq("po_number", order.po_number)
            .neq("id", id)
            .limit(1)
        : Promise.resolve({ data: null }),
    ]);

  const duplicateOfId = dupes?.[0]?.id ?? null;

  const client = (
    <ReviewClient
      order={order}
      parts={parts ?? []}
      customers={customers ?? []}
      demoMode={demo === "1"}
      duplicateOfId={duplicateOfId ?? null}
      pipelineHome={pipelineHome}
    />
  );

  if (pipelineHome) {
    return (
      <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#0a0a0a]/45 p-4 pt-8 backdrop-blur-[2px]">
        <div className="relative w-full max-w-[min(1120px,96vw)] rounded-2xl border border-[var(--color-line)] bg-[var(--color-paper)] shadow-2xl">
          {client}
        </div>
      </div>
    );
  }

  return client;
}
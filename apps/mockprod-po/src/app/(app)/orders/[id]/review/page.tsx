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
  searchParams: Promise<{ demo?: string }>;
};

export default async function ReviewPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { demo } = await searchParams;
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

  return (
    <ReviewClient
      order={order}
      parts={parts ?? []}
      customers={customers ?? []}
      demoMode={demo === "1"}
      duplicateOfId={duplicateOfId ?? null}
    />
  );
}
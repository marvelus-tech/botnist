import { Suspense } from "react";

export const dynamic = "force-dynamic";
import { CustomerPOsShell } from "@/components/customer-pos/CustomerPOsShell";
import { estimateTokenCostUsd } from "@/lib/cost";
import {
  fetchLatestDoneOrder,
  fetchOrder,
  fetchPipelineLogs,
} from "@/lib/data";
import { seedShowcaseDoneOrder } from "@/lib/demo-showcase";
import { createClient } from "@/lib/supabase/server";
import type { ValidationChip } from "@/lib/types";

type Props = {
  searchParams: Promise<{ order?: string }>;
};

export default async function HomePage({ searchParams }: Props) {
  const { order: orderId } = await searchParams;
  let order = orderId ? await fetchOrder(orderId) : null;
  if (!order) {
    order = await fetchLatestDoneOrder();
  }
  if (!order) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      const seededId = await seedShowcaseDoneOrder(user.id);
      order = await fetchOrder(seededId);
    }
  }

  const logs = order ? await fetchPipelineLogs(order.id) : [];
  const costUsd =
    order?.token_input != null && order?.token_output != null
      ? estimateTokenCostUsd(order.token_input, order.token_output)
      : null;
  const chips = (order?.validation_json ?? []) as ValidationChip[];

  return (
    <Suspense fallback={<p className="text-[var(--color-muted)]">Loading…</p>}>
      <CustomerPOsShell
        order={order}
        logs={logs}
        costUsd={costUsd}
        chips={chips}
      />
    </Suspense>
  );
}
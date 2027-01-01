import { OrderPipeline } from "@/components/OrderPipeline";
import { ReferencePipelineView } from "@/components/customer-pos/ReferencePipelineView";
import type { ValidationChip } from "@/lib/types";
import { estimateTokenCostUsd } from "@/lib/cost";
import { fetchOrder, fetchPipelineLogs } from "@/lib/data";
import Link from "next/link";
import { notFound } from "next/navigation";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ demo?: string }>;
};

export default async function OrderPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { demo } = await searchParams;
  const order = await fetchOrder(id);
  if (!order) notFound();

  const logs = await fetchPipelineLogs(id);
  const costUsd =
    order.token_input != null && order.token_output != null
      ? estimateTokenCostUsd(order.token_input, order.token_output)
      : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl">
            {order.po_number ? `PO ${order.po_number}` : "Purchase order"}
          </h1>
          <p className="font-mono-ui text-sm text-[var(--color-muted)]">
            Status: {order.status}
          </p>
        </div>
        {order.status === "needs_review" ? (
          <Link
            href={`/orders/${id}/review`}
            className="rounded-lg bg-[var(--color-success)] px-4 py-2 text-sm text-[#f6f4ef]"
          >
            Review
          </Link>
        ) : null}
      </div>
      {demo === "1" ? (
        <ReferencePipelineView
          order={order}
          logs={logs}
          chips={(order.validation_json ?? []) as ValidationChip[]}
          costUsd={costUsd}
        />
      ) : (
        <OrderPipeline
          order={order}
          logs={logs}
          costUsd={costUsd}
          demoMode={false}
        />
      )}
    </div>
  );
}
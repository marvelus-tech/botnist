"use client";

import { useRouter, useSearchParams } from "next/navigation";
import type { PurchaseOrderRow, ValidationChip } from "@/lib/types";
import { CustomerPOsPageHeader } from "@/components/customer-pos/CustomerPOsPageHeader";
import { ReferencePipelineView } from "@/components/customer-pos/ReferencePipelineView";
import { PipelineInboxRail } from "@/components/customer-pos/PipelineInboxRail";
import { ReviewPOModal } from "@/components/customer-pos/ReviewPOModal";
import { DemoOrderEntryLauncher } from "@/components/DemoOrderEntryLauncher";
import { useEffect, useState } from "react";
import { PRESENTER_KEY } from "@/lib/demo-inbox";

export function CustomerPOsShell({
  order,
  logs,
  costUsd,
  chips,
}: {
  order: PurchaseOrderRow | null;
  logs: {
    step: string;
    message: string | null;
    started_at: string;
    status?: string | null;
  }[];
  costUsd: number | null;
  chips: ValidationChip[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderParam = searchParams.get("order");
  const reviewOpen = searchParams.get("review") === "1";
  const activeOrderId = orderParam ?? order?.id ?? null;
  const [presenter, setPresenter] = useState(false);

  useEffect(() => {
    const sync = () =>
      setPresenter(sessionStorage.getItem(PRESENTER_KEY) === "1");
    sync();
    window.addEventListener("mockprod-presenter", sync);
    return () => window.removeEventListener("mockprod-presenter", sync);
  }, []);

  function onOrderStarted(id: string) {
    router.push(`/?order=${id}&review=1`);
    router.refresh();
  }

  function closeReview() {
    if (!activeOrderId) return;
    router.push(`/?order=${activeOrderId}`);
    router.refresh();
  }

  const showOrder = Boolean(order);

  return (
    <div className="space-y-6">
      <CustomerPOsPageHeader />
      <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
        <div className="min-w-0 flex-1 space-y-6">
          {presenter ? (
            <div className="rounded-2xl border border-[var(--color-line)] bg-white p-5">
              <h2 className="font-mono-ui text-xs uppercase tracking-wide text-[var(--color-muted)]">
                Presenter — error scenarios
              </h2>
              <div className="mt-4">
                <DemoOrderEntryLauncher />
              </div>
            </div>
          ) : null}
          {showOrder && order ? (
            <ReferencePipelineView
              order={order}
              logs={logs}
              chips={chips}
              costUsd={costUsd}
            />
          ) : (
            <div className="rounded-2xl border border-dashed border-[var(--color-line)] bg-[var(--color-surface)] p-12 text-center text-[var(--color-muted)]">
              <p className="font-display text-xl text-[var(--color-ink)]">
                No order selected
              </p>
              <p className="mt-2 text-sm">
                Process a PO from the inbox to open review, then watch it flow
                here after approval.
              </p>
            </div>
          )}
        </div>
        <PipelineInboxRail onOrderStarted={onOrderStarted} />
      </div>
      {reviewOpen && activeOrderId ? (
        <ReviewPOModal orderId={activeOrderId} onClose={closeReview} />
      ) : null}
    </div>
  );
}
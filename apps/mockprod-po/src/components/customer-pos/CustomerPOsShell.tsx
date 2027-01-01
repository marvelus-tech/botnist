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

  useEffect(() => {
    if (order && !orderParam) {
      router.replace(`/?order=${order.id}`);
    }
  }, [order, orderParam, router]);

  function onOrderStarted(id: string) {
    router.push(`/?order=${id}&review=1`);
    router.refresh();
  }

  function closeReview() {
    if (!activeOrderId) return;
    router.push(`/?order=${activeOrderId}`);
    router.refresh();
  }

  useEffect(() => {
    if (reviewOpen) {
      document.documentElement.classList.add("mockprod-review-dim");
    } else {
      document.documentElement.classList.remove("mockprod-review-dim");
    }
    return () => document.documentElement.classList.remove("mockprod-review-dim");
  }, [reviewOpen]);

  return (
    <div className="space-y-6">
      {reviewOpen ? (
        <div
          className="pointer-events-none fixed inset-0 z-40 bg-[#0a0a0a]/32"
          aria-hidden
        />
      ) : null}
      <CustomerPOsPageHeader />
      <div className="relative flex flex-col gap-8 lg:flex-row lg:items-start">
        <div
          className={`min-w-0 flex-1 space-y-6 transition-opacity ${
            reviewOpen ? "pointer-events-none opacity-[0.38]" : ""
          }`}
          aria-hidden={reviewOpen}
        >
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
          {order ? (
            <ReferencePipelineView
              order={order}
              logs={logs}
              chips={chips}
              costUsd={costUsd}
            />
          ) : (
            <div className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] p-12 text-center text-[var(--color-muted)]">
              Loading the last processed order…
            </div>
          )}
        </div>
        <div
          className={reviewOpen ? "pointer-events-none opacity-[0.38]" : ""}
          aria-hidden={reviewOpen}
        >
          <PipelineInboxRail onOrderStarted={onOrderStarted} />
        </div>
      </div>
      {reviewOpen && activeOrderId ? (
        <ReviewPOModal orderId={activeOrderId} onClose={closeReview} />
      ) : null}
    </div>
  );
}
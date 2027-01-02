"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ReviewClient } from "@/components/ReviewClient";
import type { PurchaseOrderRow } from "@/lib/types";
import type { DuplicateContext } from "@/components/review/DuplicateBanner";

export function ReviewPOModal({
  orderId,
  onClose,
}: {
  orderId: string;
  onClose: () => void;
}) {
  const router = useRouter();
  const [bundle, setBundle] = useState<{
    order: PurchaseOrderRow;
    parts: { part_number: string; list_price: number }[];
    customers: { name: string }[];
    duplicateOfId: string | null;
    duplicateContext: DuplicateContext | null;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void fetch(`/api/orders/${orderId}/review-bundle`)
      .then((r) => {
        if (!r.ok) throw new Error("Could not load review");
        return r.json();
      })
      .then(setBundle)
      .catch((e) =>
        setError(e instanceof Error ? e.message : "Could not load review"),
      );
  }, [orderId]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col"
      role="dialog"
      aria-modal
      aria-label="Review purchase order"
    >
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-6 pb-[5.5rem]">
        <div className="relative mx-auto w-full max-w-[min(1120px,96vw)] rounded-2xl border border-[var(--color-line)] bg-[var(--color-paper)] shadow-2xl">
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 z-10 font-mono-ui text-xs text-[var(--color-muted)] hover:text-[var(--color-ink)]"
          >
            Close
          </button>
          {error ? (
            <p className="p-8 text-[var(--color-error)]">{error}</p>
          ) : bundle ? (
            <ReviewClient
              order={bundle.order}
              parts={bundle.parts}
              customers={bundle.customers}
              demoMode
              duplicateOfId={bundle.duplicateOfId}
              duplicateContext={bundle.duplicateContext}
              pipelineHome
              footerElevated
              onPipelineClose={onClose}
              onApproved={(id) => {
                router.push(`/?order=${id}`);
                router.refresh();
              }}
            />
          ) : (
            <p className="p-12 text-center text-[var(--color-muted)]">
              Loading review…
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
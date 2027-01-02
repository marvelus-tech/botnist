"use client";

import Link from "next/link";
import type { PoStatus, PurchaseOrderRow, ValidationChip } from "@/lib/types";
import { IntegrationWritePreview } from "@/components/IntegrationWritePreview";
import { ValidationChips } from "@/components/ValidationChips";
import type { ExtractedPo } from "@/lib/types";
import {
  buildCrmPreview,
  buildErpPreview,
  type IntegrationWriteState,
} from "@/lib/integration-preview";
import { DemoPipelineFlow } from "@/components/DemoPipelineFlow";
import { WriteDestinationsPanel } from "@/components/WriteDestinationsPanel";
import { buildWriteDestinations } from "@/lib/write-destinations";
const WRITE_LABELS = [
  { id: "erp", label: "ERP" },
  { id: "crm", label: "CRM" },
  { id: "folder", label: "Folder" },
  { id: "log", label: "Order log" },
  { id: "email", label: "Email" },
];

export function OrderPipeline({
  order,
  logs,
  costUsd,
  demoMode = false,
}: {
  order: PurchaseOrderRow;
  logs: {
    step: string;
    message: string | null;
    started_at: string;
    status?: string | null;
  }[];
  costUsd?: number | null;
  demoMode?: boolean;
}) {
  const status: PoStatus = order.status;
  const chips = (order.validation_json ?? []) as ValidationChip[];
  const cost = costUsd ?? null;
  const approvedPo =
    (order.approved_json ?? order.extracted_json) as ExtractedPo | null;
  const integrationState: IntegrationWriteState =
    status === "failed"
      ? "erp-failed"
      : status === "done"
        ? "posted"
        : status === "writing"
          ? "posting"
          : "preview";

  const destinations =
    demoMode && ["writing", "done", "failed"].includes(status)
      ? buildWriteDestinations(logs, status)
      : null;

  const uploadToApprove =
    order.uploaded_at && order.approved_at
      ? new Date(order.approved_at).getTime() -
        new Date(order.uploaded_at).getTime()
      : null;

  if (demoMode && order.status === "done") {
    return (
      <div className="grid gap-8 lg:grid-cols-[1fr_280px]">
        <DemoPipelineFlow
          order={order}
          logs={logs}
          chips={(order.validation_json ?? []) as ValidationChip[]}
        />
        <aside className="rounded-2xl border border-[var(--color-line)] bg-white p-4">
          <h3 className="font-mono-ui text-xs uppercase tracking-wide text-[var(--color-muted)]">
            Run log
          </h3>
          <ul className="mt-3 max-h-[480px] space-y-2 overflow-y-auto text-xs">
            {logs.map((l, i) => (
              <li key={i} className="border-b border-[var(--color-line)] pb-2">
                <span className="font-mono-ui text-[var(--color-muted)]">
                  {new Date(l.started_at).toLocaleTimeString()}
                </span>
                <p>{l.message ?? l.step}</p>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_280px]">
      <div className="space-y-6">
        <Step
          n={1}
          title="PO arrives"
          active={status === "reading"}
          done={status !== "reading"}
        >
          <p className="font-mono-ui text-sm">
            {order.po_number
              ? `PO ${order.po_number}`
              : "PDF stored — extraction pending"}
          </p>
        </Step>

        <Step
          n={2}
          title="Read fields"
          active={status === "reading"}
          done={["needs_review", "writing", "done"].includes(status)}
        >
          {order.ai_read_ms != null ? (
            <p className="font-mono-ui text-sm">
              Read complete in {order.ai_read_ms}ms
            </p>
          ) : (
            <p className="text-sm text-[var(--color-muted)]">
              Reading the purchase order…
            </p>
          )}
        </Step>

        <Step
          n={3}
          title="Operator checkpoint"
          active={status === "needs_review"}
          done={["writing", "done"].includes(status)}
          highlight
        >
          {status === "needs_review" ? (
            <div className="space-y-3">
              <p className="text-sm font-medium">Needs your review</p>
              <ValidationChips chips={chips} />
              <Link
                href={`/orders/${order.id}/review`}
                className="inline-block rounded-lg bg-[var(--color-success)] px-4 py-2 text-sm text-[#f6f4ef]"
              >
                Open review
              </Link>
            </div>
          ) : status === "done" ? (
            <p className="text-sm">Approved and filed.</p>
          ) : null}
        </Step>

        {demoMode && approvedPo && status !== "reading" ? (
          <IntegrationWritePreview
            erp={buildErpPreview(approvedPo, integrationState)}
            crm={buildCrmPreview(approvedPo, integrationState)}
            state={integrationState}
          />
        ) : null}

        {destinations ? (
          <WriteDestinationsPanel
            rows={destinations}
            orderId={order.id}
            demoMode={demoMode}
          />
        ) : (
          <Step
            n={4}
            title="Five writes"
            active={status === "writing"}
            done={status === "done"}
          >
            <div className="flex flex-wrap gap-2">
              {WRITE_LABELS.map((w) => {
                const spinning = status === "writing";
                const complete = status === "done";
                return (
                  <div
                    key={w.id}
                    className={`rounded-xl border border-[var(--color-line)] px-3 py-2 text-sm ${
                      complete
                        ? "bg-[var(--color-success-soft)]"
                        : "bg-white"
                    }`}
                  >
                    <span className="font-mono-ui text-xs">{w.label}</span>
                    <span className="ml-2">
                      {complete ? "✓" : spinning ? "…" : "—"}
                    </span>
                  </div>
                );
              })}
            </div>
          </Step>
        )}

        {status === "done" ? (
          <div className="rounded-2xl bg-black/[0.035] p-5 font-mono-ui text-sm">
            <p className="font-display font-normal text-lg text-[var(--color-ink)]">
              Order receipt
            </p>
            <ul className="mt-3 space-y-1 text-[var(--color-muted)]">
              {uploadToApprove != null ? (
                <li>Upload → approve: {Math.round(uploadToApprove / 1000)}s</li>
              ) : null}
              <li>AI read: {order.ai_read_ms ?? "n/a"}ms</li>
              <li>
                Tokens: {order.token_input ?? "n/a"} in /{" "}
                {order.token_output ?? "n/a"} out
              </li>
              <li>
                Est. cost:{" "}
                {cost != null ? `$${cost.toFixed(4)}` : "n/a"}
              </li>
            </ul>
            <div className="mt-4 flex flex-wrap gap-3 text-xs">
              {demoMode ? (
                <Link href="/outbox" className="font-medium underline">
                  Confirmation email is in the Outbox. Open it
                </Link>
              ) : null}
              {order.customer_id ? (
                <>
                  <Link href="/erp" className="underline">
                    Open in ERP
                  </Link>
                  <Link href="/crm" className="underline">
                    Open in CRM
                  </Link>
                  <Link
                    href={`/customers/${order.customer_id}/folder`}
                    className="underline"
                  >
                    Open in customer folder
                  </Link>
                </>
              ) : null}
              {demoMode ? (
                <Link href="/order-log" className="underline">
                  Open order log
                </Link>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>

      <aside className="rounded-2xl border border-[var(--color-line)] bg-white p-4">
        <h3 className="font-mono-ui text-xs uppercase tracking-wide text-[var(--color-muted)]">
          Run log
        </h3>
        <ul className="mt-3 max-h-[480px] space-y-2 overflow-y-auto text-xs">
          {logs.map((l, i) => (
            <li key={i} className="border-b border-[var(--color-line)] pb-2">
              <span className="font-mono-ui text-[var(--color-muted)]">
                {new Date(l.started_at).toLocaleTimeString()}
              </span>
              <p>{l.message ?? l.step}</p>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}

function Step({
  n,
  title,
  children,
  active,
  done,
  highlight,
}: {
  n: number;
  title: string;
  children: React.ReactNode;
  active?: boolean;
  done?: boolean;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border border-[var(--color-line)] bg-white p-5 ${
        highlight && active ? "border-l-4 border-l-[var(--color-success)]" : ""
      }`}
    >
      <div className="flex items-baseline gap-3">
        <span className="font-mono-ui text-sm text-[var(--color-muted)]">
          {n}.
        </span>
        <h3 className="font-display text-xl">{title}</h3>
        {done ? (
          <span className="ml-auto text-[var(--color-success)]">✓</span>
        ) : null}
      </div>
      <div className="mt-3">{children}</div>
    </div>
  );
}
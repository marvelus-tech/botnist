"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { ExtractedPo, PoLine, PurchaseOrderRow, ValidationChip } from "@/lib/types";
import { ValidationChips } from "@/components/ValidationChips";
import type { DemoScenarioId } from "@/lib/demo-scenarios";
import {
  isolateDemoValidationChips,
  shouldRunDuplicateCheck,
} from "@/lib/demo-validation";
import {
  approvalBlocked,
  humanReviewRequired,
  validatePurchaseOrder,
} from "@/lib/validation";
import { DemoStage } from "@/components/DemoStage";
import { EmailDraftPreview } from "@/components/EmailDraftPreview";
import { IntegrationWritePreview } from "@/components/IntegrationWritePreview";
import {
  clarificationMissingShipDraft,
  confirmationEmailDraft,
} from "@/lib/email-drafts";
import {
  buildCrmPreview,
  buildErpPreview,
  type IntegrationWriteState,
} from "@/lib/integration-preview";
import { getSampleById } from "@/lib/demo-samples";

export function ReviewClient({
  order,
  parts,
  customers,
  demoMode = false,
  duplicateOfId,
}: {
  order: PurchaseOrderRow;
  parts: { part_number: string; list_price: number }[];
  customers: { name: string }[];
  demoMode?: boolean;
  duplicateOfId?: string | null;
}) {
  const router = useRouter();
  const initial =
    order.approved_json ?? order.extracted_json ?? emptyPo();

  const [form, setForm] = useState<ExtractedPo>(initial);
  const [emailDraft, setEmailDraft] = useState(order.email_draft ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [erpHeld, setErpHeld] = useState(order.status === "failed");

  const scenario = form._demo?.scenario as DemoScenarioId | undefined;

  const chips = useMemo(() => {
    const dupes =
      duplicateOfId && shouldRunDuplicateCheck(scenario)
        ? [{ id: duplicateOfId, status: "done" }]
        : [];
    return isolateDemoValidationChips(
      validatePurchaseOrder(form, parts, customers, {
        duplicateMatches: dupes,
      }) as ValidationChip[],
      scenario,
    );
  }, [form, parts, customers, duplicateOfId, scenario]);

  const blocked = approvalBlocked(chips);
  const heldForReview = humanReviewRequired(chips) || erpHeld;

  const integrationState: IntegrationWriteState = erpHeld
    ? "erp-failed"
    : blocked
      ? "blocked"
      : "preview";

  const confirmation = confirmationEmailDraft(form);
  const clarification =
    scenario === "missing-ship-to" ? clarificationMissingShipDraft(form) : null;

  const sourceFormat =
    form._demo?.sourceFormat ??
    (form._demo?.sampleId
      ? getSampleById(form._demo.sampleId)?.formatLabel
      : null);

  async function approve(retryErp = false) {
    setBusy(true);
    setError(null);
    setErpHeld(false);
    try {
      const payload = {
        approved: form,
        emailDraft,
        retryErp,
      };
      const res = await fetch(`/api/orders/${order.id}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        error?: string;
        message?: string;
        held?: boolean;
      };
      if (res.status === 503 && json.error === "erp_timeout") {
        setErpHeld(true);
        setError(
          json.message ??
            "Not saved to the ERP. Your approved order is held here until you retry.",
        );
        return;
      }
      if (!res.ok) throw new Error(json.error ?? json.message ?? "Approve failed");
      router.push(`/orders/${order.id}${demoMode ? "?demo=1" : ""}`);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Approve failed");
    } finally {
      setBusy(false);
    }
  }

  function applyCustomerShipTo(name: string) {
    const saved =
      name === "Midwest Fabrication LLC"
        ? "2200 Steel Rd, Receiving Dock B, Gary, IN 46402"
        : name === "Harbor Logistics Inc"
          ? "88 Dock St, Warehouse 3, Baltimore, MD 21202"
          : "";
    if (saved) setForm((f) => ({ ...f, ship_to: saved }));
  }

  const content = (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,44%)_minmax(0,56%)]">
      <div
        className={`demo-source-panel min-h-[60vh] rounded-2xl border bg-[var(--color-surface)] p-2 border-[var(--color-line)]`}
      >
        {sourceFormat ? (
          <p className="mb-2 px-2 font-mono-ui text-[10px] uppercase tracking-wide text-[var(--color-muted)]">
            Source: {sourceFormat}
          </p>
        ) : null}
        <iframe
          title="Purchase order PDF"
          src={`/api/orders/${order.id}/pdf`}
          className="h-[70vh] w-full rounded-xl bg-white"
        />
      </div>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-3xl">Review purchase order</h1>
          <p className="mt-1 text-sm text-[var(--color-muted)]">
            Nothing is written to ERP, CRM, folders, or email until you approve below.
          </p>
        </div>

        {heldForReview ? (
          <div className="demo-alert rounded-xl border px-4 py-3 text-sm">
            <p className="font-medium text-[var(--color-ink)]">Held for human review</p>
            <p className="mt-1 text-[var(--color-muted)]">
              {erpHeld
                ? "ERP save did not finish. Retry below. The system checks for an existing sales order so you do not create a duplicate."
                : "Fix highlighted fields or choose a catalog match. Approval stays off until checks pass."}
            </p>
          </div>
        ) : null}

        <section className={chips.some((c) => c.status !== "pass") ? "demo-focus-panel rounded-xl p-4" : ""}>
          <h2 className="font-mono-ui text-xs uppercase tracking-wide text-[var(--color-muted)]">
            Checks before you approve
          </h2>
          <div className="mt-2">
            <ValidationChips chips={chips} />
          </div>
          {duplicateOfId ? (
            <p className="mt-3 text-sm">
              Existing order:{" "}
              <Link
                href={`/orders/${duplicateOfId}`}
                className="font-mono-ui underline"
              >
                View sales order
              </Link>
              . Discard this copy or change the PO number to mark a revision.
            </p>
          ) : null}
        </section>

        <FieldGroup title="Where this goes — ERP / CRM">
          <Field label="PO number">
            <input
              className="field-input"
              value={form.po_number}
              onChange={(e) => setForm({ ...form, po_number: e.target.value })}
            />
          </Field>
          <Field label="Customer">
            <input
              className="field-input"
              value={form.customer_name}
              onChange={(e) =>
                setForm({ ...form, customer_name: e.target.value })
              }
            />
          </Field>
          <Field label="Ship-to address" highlight={!form.ship_to?.trim()}>
            <textarea
              className="field-input min-h-[72px]"
              value={form.ship_to}
              onChange={(e) => setForm({ ...form, ship_to: e.target.value })}
            />
            {!form.ship_to?.trim() ? (
              <button
                type="button"
                className="mt-2 text-sm text-[var(--color-ink)] underline"
                onClick={() => applyCustomerShipTo(form.customer_name)}
              >
                Use saved address for {form.customer_name || "customer"}
              </button>
            ) : null}
          </Field>
          <Field label="Buyer name">
            <input
              className="field-input"
              value={form.buyer_name}
              onChange={(e) => setForm({ ...form, buyer_name: e.target.value })}
            />
          </Field>
          <Field label="Buyer email">
            <input
              className="field-input"
              value={form.buyer_email}
              onChange={(e) =>
                setForm({ ...form, buyer_email: e.target.value })
              }
            />
          </Field>
          <Field label="Requested ship date">
            <input
              type="date"
              className="field-input"
              value={form.requested_ship_date?.slice(0, 10) ?? ""}
              onChange={(e) =>
                setForm({ ...form, requested_ship_date: e.target.value })
              }
            />
          </Field>
        </FieldGroup>

        <FieldGroup title="Line items">
          {form.lines.map((line, idx) => (
            <LineEditor
              key={idx}
              line={line}
              parts={parts}
              onChange={(next) => {
                const lines = [...form.lines];
                lines[idx] = next;
                setForm({ ...form, lines });
              }}
            />
          ))}
        </FieldGroup>

        <IntegrationWritePreview
          erp={buildErpPreview(form, integrationState)}
          crm={buildCrmPreview(form, integrationState)}
          state={integrationState}
        />

        <FieldGroup title="Customer confirmation email">
          <EmailDraftPreview
            draft={confirmation}
            editableBody={emailDraft}
            onBodyChange={setEmailDraft}
          />
        </FieldGroup>

        {clarification ? (
          <FieldGroup title="Clarification request (if ship-to stays missing)">
            <EmailDraftPreview draft={clarification} sendsAfterApproval={false} />
            <p className="text-xs text-[var(--color-muted)]">
              Shown for this error demo. Fix ship-to or use the saved address, then approve to send
              the confirmation email above.
            </p>
          </FieldGroup>
        ) : null}

        {erpHeld ? (
          <button
            type="button"
            disabled={busy}
            onClick={() => void approve(true)}
            className="demo-cta w-full rounded-xl px-4 py-3 font-medium disabled:opacity-50"
          >
            {busy ? "Retrying ERP…" : "Retry ERP save (no duplicate order)"}
          </button>
        ) : (
          <button
            type="button"
            disabled={
              busy || (order.status !== "needs_review" && !erpHeld) || blocked
            }
            onClick={() => void approve(false)}
            className="demo-cta w-full rounded-xl px-4 py-3 font-medium disabled:opacity-50"
          >
            {busy
              ? "Filing…"
              : blocked
                ? "Approve (fix checks first)"
                : "Approve and file to five systems"}
          </button>
        )}
        {error ? (
          <p className="text-sm text-[var(--color-error)]">{error}</p>
        ) : null}
        {demoMode ? (
          <Link
            href="/sample-order-entry"
            className="inline-block text-sm text-[var(--color-muted)] underline"
          >
            Back to demo scenarios
          </Link>
        ) : null}
      </div>
    </div>
  );

  if (demoMode) {
    return <DemoStage>{content}</DemoStage>;
  }
  return content;
}

function LineEditor({
  line,
  parts,
  onChange,
}: {
  line: PoLine;
  parts: { part_number: string; list_price: number }[];
  onChange: (line: PoLine) => void;
}) {
  const uncertain =
    line.read_confidence != null &&
    line.read_confidence < 0.75 &&
    (line.part_alternatives?.length ?? 0) > 1;

  return (
    <div
      className={`grid gap-2 rounded-lg border p-3 ${
        uncertain
          ? "demo-focus-panel border-[var(--color-gold)]"
          : "border-[var(--color-line)]"
      }`}
    >
      {uncertain ? (
        <p className="text-sm text-[var(--color-muted)]">
          Low confidence on part number
          {line.source_text ? (
            <>
              {" "}
              near:{" "}
              <span className="font-mono-ui text-xs text-[var(--color-ink)]">
                {line.source_text}
              </span>
            </>
          ) : null}
        </p>
      ) : null}
      {uncertain && line.part_alternatives ? (
        <div className="flex flex-wrap gap-2">
          {line.part_alternatives.map((alt) => {
            const catalog = parts.find(
              (p) =>
                p.part_number.toUpperCase() === alt.part_number.toUpperCase(),
            );
            return (
              <button
                key={alt.part_number}
                type="button"
                className="rounded-lg border border-[var(--color-gold)] bg-white px-3 py-1.5 text-sm hover:bg-[var(--color-gold-soft)]"
                onClick={() =>
                  onChange({
                    ...line,
                    part_number: alt.part_number,
                    unit_price: catalog?.list_price ?? line.unit_price,
                    read_confidence: 1,
                    part_alternatives: undefined,
                  })
                }
              >
                {alt.part_number}
                {alt.label ? ` (${alt.label})` : ""}
              </button>
            );
          })}
        </div>
      ) : null}
      <input
        className="font-mono-ui text-sm"
        value={line.part_number}
        onChange={(e) => onChange({ ...line, part_number: e.target.value })}
      />
      <input
        value={line.description ?? ""}
        onChange={(e) => onChange({ ...line, description: e.target.value })}
      />
      <div className="grid grid-cols-3 gap-2">
        <input
          type="number"
          value={line.quantity}
          onChange={(e) =>
            onChange({ ...line, quantity: Number(e.target.value) })
          }
        />
        <input
          type="number"
          step="0.01"
          value={line.unit_price}
          onChange={(e) =>
            onChange({ ...line, unit_price: Number(e.target.value) })
          }
        />
        <input
          type="number"
          step="0.01"
          value={line.line_total}
          onChange={(e) =>
            onChange({ ...line, line_total: Number(e.target.value) })
          }
        />
      </div>
    </div>
  );
}

function FieldGroup({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h2 className="font-mono-ui text-xs uppercase tracking-wide text-[var(--color-muted)]">
        {title}
      </h2>
      <div className="mt-2 space-y-3">{children}</div>
    </section>
  );
}

function Field({
  label,
  children,
  highlight,
}: {
  label: string;
  children: React.ReactNode;
  highlight?: boolean;
}) {
  return (
    <label className="block text-sm">
      <span
        className={
          highlight ? "font-medium text-[var(--color-error)]" : "text-[var(--color-muted)]"
        }
      >
        {label}
      </span>
      <div className="mt-1">{children}</div>
    </label>
  );
}

function emptyPo(): ExtractedPo {
  return {
    po_number: "",
    po_date: "",
    customer_name: "",
    buyer_name: "",
    buyer_email: "",
    bill_to: "",
    ship_to: "",
    lines: [],
    subtotal: 0,
    tax: 0,
    freight: 0,
    total: 0,
    requested_ship_date: "",
  };
}
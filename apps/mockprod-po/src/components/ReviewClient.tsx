"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { ExtractedPo, PurchaseOrderRow, ValidationChip } from "@/lib/types";
import { ValidationChips } from "@/components/ValidationChips";
import { validatePurchaseOrder } from "@/lib/validation";

export function ReviewClient({
  order,
  parts,
  customers,
}: {
  order: PurchaseOrderRow;
  parts: { part_number: string; list_price: number }[];
  customers: { name: string }[];
}) {
  const router = useRouter();
  const initial =
    order.approved_json ??
    order.extracted_json ??
    emptyPo();

  const [form, setForm] = useState<ExtractedPo>(initial);
  const [emailDraft, setEmailDraft] = useState(order.email_draft ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const chips = useMemo(
    () => validatePurchaseOrder(form, parts, customers),
    [form, parts, customers],
  ) as ValidationChip[];

  async function approve() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/orders/${order.id}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ approved: form, emailDraft }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Approve failed");
      router.push(`/orders/${order.id}`);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Approve failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[45%_55%]">
      <div className="min-h-[60vh] rounded-2xl border border-[var(--color-line)] bg-white p-2">
        <iframe
          title="Purchase order PDF"
          src={`/api/orders/${order.id}/pdf`}
          className="h-[70vh] w-full rounded-xl"
        />
      </div>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-3xl">Review purchase order</h1>
          <p className="mt-1 text-sm text-[var(--color-muted)]">
            Review before anything is written
          </p>
        </div>

        <section>
          <h2 className="font-mono-ui text-xs uppercase tracking-wide text-[var(--color-muted)]">
            Checks before you approve
          </h2>
          <div className="mt-2">
            <ValidationChips chips={chips} />
          </div>
        </section>

        <FieldGroup title="Where this goes — ERP / CRM">
          <Field label="PO number">
            <input
              className="w-full rounded-lg border border-[var(--color-ink)] bg-white px-3 py-2"
              value={form.po_number}
              onChange={(e) => setForm({ ...form, po_number: e.target.value })}
            />
          </Field>
          <Field label="Customer">
            <input
              className="w-full rounded-lg border border-[var(--color-ink)] bg-white px-3 py-2"
              value={form.customer_name}
              onChange={(e) =>
                setForm({ ...form, customer_name: e.target.value })
              }
            />
          </Field>
          <Field label="Buyer name">
            <input
              className="w-full rounded-lg border border-[var(--color-ink)] bg-white px-3 py-2"
              value={form.buyer_name}
              onChange={(e) => setForm({ ...form, buyer_name: e.target.value })}
            />
          </Field>
          <Field label="Buyer email">
            <input
              className="w-full rounded-lg border border-[var(--color-ink)] bg-white px-3 py-2"
              value={form.buyer_email}
              onChange={(e) =>
                setForm({ ...form, buyer_email: e.target.value })
              }
            />
          </Field>
          <Field label="Requested ship date">
            <input
              type="date"
              className="w-full rounded-lg border border-[var(--color-ink)] bg-white px-3 py-2"
              value={form.requested_ship_date?.slice(0, 10) ?? ""}
              onChange={(e) =>
                setForm({ ...form, requested_ship_date: e.target.value })
              }
            />
          </Field>
        </FieldGroup>

        <FieldGroup title="Line items">
          {form.lines.map((line, idx) => (
            <div
              key={idx}
              className="grid gap-2 rounded-lg border border-[var(--color-line)] p-3"
            >
              <input
                className="font-mono-ui text-sm"
                value={line.part_number}
                onChange={(e) => {
                  const lines = [...form.lines];
                  lines[idx] = { ...line, part_number: e.target.value };
                  setForm({ ...form, lines });
                }}
              />
              <input
                value={line.description ?? ""}
                onChange={(e) => {
                  const lines = [...form.lines];
                  lines[idx] = { ...line, description: e.target.value };
                  setForm({ ...form, lines });
                }}
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="number"
                  value={line.quantity}
                  onChange={(e) => {
                    const lines = [...form.lines];
                    lines[idx] = {
                      ...line,
                      quantity: Number(e.target.value),
                    };
                    setForm({ ...form, lines });
                  }}
                />
                <input
                  type="number"
                  step="0.01"
                  value={line.unit_price}
                  onChange={(e) => {
                    const lines = [...form.lines];
                    lines[idx] = {
                      ...line,
                      unit_price: Number(e.target.value),
                    };
                    setForm({ ...form, lines });
                  }}
                />
                <input
                  type="number"
                  step="0.01"
                  value={line.line_total}
                  onChange={(e) => {
                    const lines = [...form.lines];
                    lines[idx] = {
                      ...line,
                      line_total: Number(e.target.value),
                    };
                    setForm({ ...form, lines });
                  }}
                />
              </div>
            </div>
          ))}
        </FieldGroup>

        <FieldGroup title="Email">
          <textarea
            className="min-h-[160px] w-full rounded-lg border border-[var(--color-ink)] bg-white px-3 py-2 font-mono-ui text-sm"
            value={emailDraft}
            onChange={(e) => setEmailDraft(e.target.value)}
          />
        </FieldGroup>

        <button
          type="button"
          disabled={busy || order.status !== "needs_review"}
          onClick={() => void approve()}
          className="w-full rounded-lg bg-[var(--color-success)] px-4 py-3 text-[#f6f4ef] disabled:opacity-50"
        >
          {busy ? "Filing…" : "Approve and file to five systems"}
        </button>
        {error ? (
          <p className="text-sm text-[var(--color-error)]">{error}</p>
        ) : null}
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
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-sm">
      <span className="text-[var(--color-muted)]">{label}</span>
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
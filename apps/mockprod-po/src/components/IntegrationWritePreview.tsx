"use client";

import type { ReactNode } from "react";
import { money } from "@/lib/po-totals";
import type {
  CrmUpdatePreview,
  ErpSalesOrderPreview,
  IntegrationWriteState,
} from "@/lib/integration-preview";

export function IntegrationWritePreview({
  erp,
  crm,
  state,
  layout = "both",
}: {
  erp: ErpSalesOrderPreview;
  crm: CrmUpdatePreview;
  state: IntegrationWriteState;
  layout?: "both" | "erp-only" | "crm-only";
}) {
  const erpHighlight = state === "erp-failed" || state === "posted";
  return (
    <section className="space-y-3">
      {layout === "both" ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-mono-ui text-xs uppercase tracking-wide text-[var(--color-muted)]">
            Integration preview (ERP / CRM)
          </h2>
          <span className="font-mono-ui text-[10px] text-[var(--color-muted)]">
            Simulated write — matches what approve will create
          </span>
        </div>
      ) : null}
      <div className="grid gap-3 lg:grid-cols-2">
        {layout !== "crm-only" ? (
          <ErpCard erp={erp} highlight={erpHighlight && state === "erp-failed"} />
        ) : null}
        {layout !== "erp-only" ? <CrmCard crm={crm} /> : null}
      </div>
    </section>
  );
}

function ErpCard({
  erp,
  highlight,
}: {
  erp: ErpSalesOrderPreview;
  highlight?: boolean;
}) {
  return (
    <DemoCard highlight={highlight} title="ERP sales order">
      <p className="font-mono-ui text-[10px] text-[var(--color-muted)]">{erp.system}</p>
      <p className="mt-2 font-display text-lg">{erp.orderNumber}</p>
      <p className="text-sm text-[var(--color-muted)]">{erp.statusLabel}</p>
      <dl className="mt-3 space-y-1 text-xs">
        <Row k="Customer" v={erp.customer} />
        <Row k="Ship-to" v={erp.shipTo} />
        <Row k="Terms" v={erp.terms} />
        <Row k="Ship date" v={erp.requestedShip} />
      </dl>
      <table className="mt-3 w-full text-left text-xs">
        <thead>
          <tr className="text-[var(--color-muted)]">
            <th className="pb-1">Part</th>
            <th className="pb-1">Qty</th>
            <th className="pb-1 text-right">Ext.</th>
          </tr>
        </thead>
        <tbody>
          {erp.lines.map((l) => (
            <tr key={l.line} className="border-t border-[var(--color-line)]">
              <td className="py-1 font-mono-ui">{l.part}</td>
              <td className="py-1">{l.qty}</td>
              <td className="py-1 text-right">{money(l.extended)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-right font-mono-ui text-sm">
        Total {money(erp.orderTotal)} {erp.currency}
      </p>
    </DemoCard>
  );
}

function CrmCard({ crm }: { crm: CrmUpdatePreview }) {
  return (
    <DemoCard title="CRM update">
      <p className="font-mono-ui text-[10px] text-[var(--color-muted)]">{crm.system}</p>
      <p className="mt-2 font-display text-lg">{crm.account}</p>
      <p className="text-sm text-[var(--color-muted)]">{crm.statusLabel}</p>
      <dl className="mt-3 space-y-1 text-xs">
        <Row k="Contact" v={crm.contact} />
        <Row k="Email" v={crm.email} />
        <Row k="Activity" v={crm.lastActivity} />
      </dl>
    </DemoCard>
  );
}

function DemoCard({
  title,
  children,
  highlight,
}: {
  title: string;
  children: ReactNode;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border bg-[var(--color-surface)] p-4 ${
        highlight
          ? "demo-focus-panel border-[var(--color-gold)]"
          : "border-[var(--color-line)]"
      }`}
    >
      <h3 className="font-mono-ui text-xs uppercase tracking-wide text-[var(--color-muted)]">
        {title}
      </h3>
      {children}
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="grid grid-cols-[5.5rem_1fr] gap-2">
      <dt className="text-[var(--color-muted)]">{k}</dt>
      <dd>{v}</dd>
    </div>
  );
}
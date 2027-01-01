import type { ExtractedPo, PurchaseOrderRow } from "@/lib/types";
import { buildWriteDestinations, type WriteDestinationRow } from "@/lib/write-destinations";
import { money } from "@/lib/po-totals";

export type ReferenceDestinationCard = {
  id: string;
  stepLabel: string;
  title: string;
  resultLine: string;
  openLabel: string;
  openHref: string;
  status: WriteDestinationRow["status"];
  timingMs: number | null;
};

type LogRow = {
  step: string;
  message: string | null;
  started_at: string;
  status?: string | null;
};

const CARD_META: {
  id: string;
  step: string;
  stepLabel: string;
  title: string;
  openLabel: string;
  href: (order: PurchaseOrderRow) => string;
}[] = [
  {
    id: "log",
    step: "write_log",
    stepLabel: "STEP 04",
    title: "Spreadsheet",
    openLabel: "Open the order log ↗",
    href: () => "/order-log",
  },
  {
    id: "crm",
    step: "write_crm",
    stepLabel: "STEP 05",
    title: "CRM",
    openLabel: "Open in CRM ↗",
    href: () => "/crm",
  },
  {
    id: "erp",
    step: "write_erp",
    stepLabel: "STEP 06",
    title: "ERP",
    openLabel: "Open in ERP ↗",
    href: () => "/erp",
  },
  {
    id: "folder",
    step: "write_folder",
    stepLabel: "STEP 07",
    title: "Customer folder",
    openLabel: "Open folder ↗",
    href: (order) =>
      order.customer_id
        ? `/customers/${order.customer_id}/folder`
        : "/folders",
  },
];

function stepDurationMs(logs: LogRow[], step: string): number | null {
  const rows = logs.filter((l) => l.step === step);
  const start = rows.find((r) => r.status === "running");
  const end = rows.find((r) => r.status === "complete" || r.status === "failed");
  if (!start || !end) return null;
  return (
    new Date(end.started_at).getTime() - new Date(start.started_at).getTime()
  );
}

function formatResultLine(
  id: string,
  order: PurchaseOrderRow,
  extracted: ExtractedPo | null,
  detail: string,
): string {
  const po = extracted;
  switch (id) {
    case "log":
      return detail.includes("row") ? detail : "Order log · row added";
    case "crm": {
      const company = po?.customer_name ?? "Account";
      const contact = po?.buyer_name ?? "contact";
      return detail.toLowerCase().includes("crm")
        ? `Created ${company} + ${contact}`
        : `Created ${company} + ${contact}`;
    }
    case "erp": {
      const so = detail.match(/SO-[\w-]+/)?.[0] ?? `SO-${order.po_number ?? "—"}`;
      const lines = po?.lines?.length ?? 0;
      const total = po?.total != null ? money(po.total) : money(order.total ?? 0);
      return `${so} · ${lines} lines · ${total}`;
    }
    case "folder":
      return detail.toLowerCase().includes("saved") ? "2 files saved" : detail;
    default:
      return detail;
  }
}

export function buildReferenceDestinationCards(
  order: PurchaseOrderRow,
  logs: LogRow[],
): ReferenceDestinationCard[] {
  const rows = buildWriteDestinations(logs, order.status);
  const byId = new Map(rows.map((r) => [r.id, r]));
  const extracted = (order.approved_json ?? order.extracted_json) as ExtractedPo | null;

  return CARD_META.map((meta) => {
    const row = byId.get(meta.id);
    const status = row?.status ?? "pending";
    return {
      id: meta.id,
      stepLabel: meta.stepLabel,
      title: meta.title,
      resultLine: formatResultLine(
        meta.id,
        order,
        extracted,
        row?.detail ?? "Waiting…",
      ),
      openLabel: meta.openLabel,
      openHref: meta.href(order),
      status,
      timingMs: stepDurationMs(logs, meta.step),
    };
  });
}
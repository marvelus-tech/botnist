export type DestinationStatus = "posted" | "pending" | "failed";

export interface WriteDestinationRow {
  id: string;
  label: string;
  detail: string;
  status: DestinationStatus;
}

const DESTINATIONS = [
  { id: "erp", step: "write_erp", label: "ERP sales order" },
  { id: "crm", step: "write_crm", label: "CRM account & contact" },
  { id: "folder", step: "write_folder", label: "Customer folder" },
  { id: "log", step: "write_log", label: "Order log spreadsheet" },
  { id: "email", step: "write_email", label: "Confirmation email" },
] as const;

type LogRow = { step: string; message: string | null; status?: string | null };

export function buildWriteDestinations(
  logs: LogRow[],
  orderStatus: string,
): WriteDestinationRow[] {
  const byStep = new Map<string, LogRow[]>();
  for (const l of logs) {
    const arr = byStep.get(l.step) ?? [];
    arr.push(l);
    byStep.set(l.step, arr);
  }

  function stepStatus(step: string): DestinationStatus {
    const rows = byStep.get(step) ?? [];
    const last = rows[rows.length - 1];
    if (!last) {
      if (orderStatus === "done") return "posted";
      return "pending";
    }
    if (last.status === "failed") return "failed";
    if (last.status === "complete") return "posted";
    if (last.status === "running") return "pending";
    return "pending";
  }

  return DESTINATIONS.map((d) => {
    const rows = byStep.get(d.step) ?? [];
    const last = rows[rows.length - 1];
    const status = stepStatus(d.step);

    return {
      id: d.id,
      label: d.label,
      detail: last?.message ?? "Waiting for approval",
      status,
    };
  });
}
export const INVOICE_DEMO_DAY = "2027-01-07";

export function demoTodayLabel(): string {
  return "Thu, Jan 7, 2027";
}

export function formatDemoDateTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export const INVOICE_ERP_WRITE_AT = "2027-01-07T14:48:00-05:00";
export {
  SHIPPING_DEMO_TODAY as QC_DEMO_TODAY,
  SHIPPING_DEMO_ERP_WRITE_AT as QC_DEMO_ERP_WRITE_AT,
  demoTodayLabel,
  formatDemoDate,
  formatDemoDateTime,
} from "@/lib/shipping-demo/dates";

/** Thu, Jan 7, 2027 — QC dock shoot window (2:05–2:11 PM Chicago). */
const SHOOT_START = new Date("2027-01-07T14:05:00-06:00");

export function qcShootTimestamp(index: number): string {
  const d = new Date(SHOOT_START.getTime() + index * 45_000);
  return d.toISOString();
}

/** Ship date echoed in dent-claim copy */
export const QC_SHIP_DATE_LABEL = "Thu, Jan 7";

export const QC_DENT_CLAIM_EMAIL_DATE = "Thu, Jan 21, 2027";
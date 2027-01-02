export {
  VENDOR_DEMO_TODAY as SHIPPING_DEMO_TODAY,
  VENDOR_DEMO_ERP_WRITE_AT as SHIPPING_DEMO_ERP_WRITE_AT,
  demoTodayLabel,
  formatDemoDateTime,
} from "@/lib/vendor-demo/dates";

const chicago: Intl.DateTimeFormatOptions = { timeZone: "America/Chicago" };

const fmtDemoDay = new Intl.DateTimeFormat("en-US", {
  ...chicago,
  weekday: "short",
  month: "short",
  day: "numeric",
});

/** e.g. Sat, Jan 16 from 2027-01-16 */
export function formatDemoDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  if (/^[A-Za-z]{3},/.test(iso)) return iso.replace(/\s·.*$/, "").trim();
  const d = new Date(iso.includes("T") ? iso : `${iso}T12:00:00-06:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return fmtDemoDay.format(d);
}
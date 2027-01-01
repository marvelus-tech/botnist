/** Demo 2 anchor: Thursday Jan 7, 2027 (matches reference video weekday labels). */
export const VENDOR_DEMO_TODAY = new Date("2027-01-07T12:00:00-05:00");

const fmtLong = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
});

const fmtHeader = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
});

export function demoTodayLabel(): string {
  return fmtHeader.format(VENDOR_DEMO_TODAY);
}

export function formatSentLabel(isoDate: string): string {
  return `Sent ${fmtLong.format(new Date(isoDate + "T12:00:00"))}`;
}

export function businessDaysBetween(startIso: string, end: Date = VENDOR_DEMO_TODAY): number {
  const start = new Date(startIso + "T12:00:00");
  let count = 0;
  const cur = new Date(start);
  cur.setDate(cur.getDate() + 1);
  while (cur <= end) {
    const d = cur.getDay();
    if (d !== 0 && d !== 6) count += 1;
    cur.setDate(cur.getDate() + 1);
  }
  return count;
}

export function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function addDays(base: Date, days: number): Date {
  const n = new Date(base);
  n.setDate(n.getDate() + days);
  return n;
}
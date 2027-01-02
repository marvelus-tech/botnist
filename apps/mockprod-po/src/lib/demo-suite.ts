export type DemoSuiteStatus = "live" | "planned";

export interface DemoSuiteEntry {
  number: number;
  slug: string | null;
  href: string | null;
  title: string;
  summary: string;
  status: DemoSuiteStatus;
}

/** Six-demo suite for client walkthroughs (MockProd fictional data). */
export const DEMO_SUITE: DemoSuiteEntry[] = [
  {
    number: 1,
    slug: "sample-order-entry",
    href: "/sample-order-entry",
    title: "Purchase order entry",
    summary:
      "Read a customer PO, run checks, correct a line, and approve before anything is written to ERP, CRM, or email.",
    status: "live",
  },
  {
    number: 2,
    slug: "vendor-follow-ups",
    href: "/vendor-follow-ups",
    title: "Supplier orders and follow-ups",
    summary: "Draft supplier POs, track confirmations, and approve follow-up emails when a supplier is quiet.",
    status: "live",
  },
  {
    number: 3,
    slug: "shipping-quotes",
    href: "/shipping-quotes",
    title: "Shipping quotes",
    summary:
      "Draft carrier quote requests from order details, compare returned rates, and book freight with human approval at every send.",
    status: "live",
  },
  {
    number: 4,
    slug: "qc-photos",
    href: "/qc-photos",
    title: "QC photos",
    summary:
      "Shoot the job tag first, file unit photos to the customer folder, and share galleries when claims show up later.",
    status: "live",
  },
  {
    number: 5,
    slug: "invoice-match",
    href: "/invoice-match",
    title: "Quote and invoice checks",
    summary:
      "Pair supplier invoices to approved quotes, compare every line, and approve payment only after exceptions are cleared.",
    status: "live",
  },
  {
    number: 6,
    slug: "workspace",
    href: "/workspace",
    title: "One workspace for your team",
    summary:
      "Role-based home, global search, connected systems, licence consolidation, and approval trail across demos 1 through 5.",
    status: "live",
  },
];
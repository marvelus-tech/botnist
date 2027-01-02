import type { PlatformRoleId, TaskTile } from "./types";

const ALL_TASKS: TaskTile[] = [
  {
    id: "po-review",
    label: "Customer POs to review",
    href: "/",
    highlights: ["Midwest Fabrication MWF-7721", "Harbor Logistics HLI-4418"],
    roles: ["dana_purchasing", "alex_operations", "morgan_owner"],
  },
  {
    id: "vendor-follow",
    label: "Supplier orders waiting on confirmation",
    href: "/vendor-follow-ups",
    highlights: ["PO-45208 Fennimore Finishing (no reply)", "PO-44018 Whitlow Caster (waiting)"],
    roles: ["dana_purchasing", "alex_operations", "morgan_owner"],
  },
  {
    id: "ship-quotes",
    label: "Freight quotes to compare",
    href: "/shipping-quotes",
    highlights: ["SO-10491 Granary Hill Markets workbenches", "SO-10492 Kessler-Dunn utility carts"],
    roles: ["dana_purchasing", "alex_operations", "morgan_owner"],
  },
  {
    id: "qc-due",
    label: "QC photo sets due today",
    href: "/qc-photos",
    highlights: ["Job 24-131 Tessaro unit 2 (34 photos filed)", "Job 24-127 Kessler cart unit 1"],
    roles: ["dana_purchasing", "alex_operations", "morgan_owner", "luis_shop"],
  },
  {
    id: "jobs-ship",
    label: "Jobs due to ship this week",
    href: "/shipping-quotes",
    highlights: ["SO-10491 leaves Mon Jan 11", "SO-10493 Tessaro tool cabinets"],
    roles: ["luis_shop", "alex_operations"],
  },
  {
    id: "invoice-checks",
    label: "Supplier invoices with exceptions",
    href: "/invoice-match",
    highlights: ["PO-8820 Greer upright frame variance", "PO-2219 Tessaro Rev 2 lines"],
    roles: ["dana_purchasing", "jordan_accounts", "morgan_owner", "alex_operations"],
  },
  {
    id: "payment-hold",
    label: "Payment export on hold",
    href: "/invoice-match",
    highlights: ["2 open exceptions block ERP batch", "Midland PO-4471 already cleared"],
    roles: ["jordan_accounts", "dana_purchasing", "morgan_owner"],
  },
];

export function taskTilesForRole(roleId: PlatformRoleId): TaskTile[] {
  return ALL_TASKS.filter((t) => t.roles.includes(roleId));
}
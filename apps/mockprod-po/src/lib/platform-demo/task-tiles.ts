import type { PlatformRoleId, TaskTile } from "./types";

const ALL_TASKS: TaskTile[] = [
  {
    id: "po-review",
    label: "Customer POs to review",
    highlights: [
      { label: "Midwest Fabrication MWF-7721", href: "/" },
      { label: "Harbor Logistics HLI-4418", href: "/" },
    ],
    roles: ["dana_purchasing", "alex_operations", "morgan_owner"],
  },
  {
    id: "vendor-follow",
    label: "Supplier orders waiting on confirmation",
    highlights: [
      { label: "PO-45208 Fennimore Finishing (no reply)", href: "/vendor-follow-ups" },
      { label: "PO-44018 Whitlow Caster (waiting)", href: "/vendor-follow-ups" },
    ],
    roles: ["dana_purchasing", "alex_operations", "morgan_owner"],
  },
  {
    id: "ship-quotes",
    label: "Freight quotes to compare",
    highlights: [
      { label: "SO-10491 Granary Hill Markets workbenches", href: "/shipping-quotes" },
      { label: "SO-10492 Kessler-Dunn utility carts", href: "/shipping-quotes" },
    ],
    roles: ["dana_purchasing", "alex_operations", "morgan_owner"],
  },
  {
    id: "qc-due",
    label: "QC photo sets due today",
    highlights: [
      { label: "Job 24-131 Tessaro unit 2 (34 photos filed)", href: "/qc-photos" },
      { label: "Job 24-127 Kessler cart unit 1", href: "/qc-photos" },
    ],
    roles: ["dana_purchasing", "alex_operations", "morgan_owner", "luis_shop"],
  },
  {
    id: "jobs-ship",
    label: "Jobs due to ship this week",
    highlights: [
      { label: "SO-10491 leaves Mon Jan 11", href: "/shipping-quotes" },
      { label: "SO-10493 Tessaro tool cabinets", href: "/shipping-quotes" },
    ],
    roles: ["luis_shop", "alex_operations"],
  },
  {
    id: "invoice-checks",
    label: "Supplier invoices with exceptions",
    highlights: [
      { label: "PO-8820 Greer upright frame variance", href: "/invoice-match" },
      { label: "PO-2219 Tessaro Rev 2 lines", href: "/invoice-match" },
    ],
    roles: ["dana_purchasing", "jordan_accounts", "morgan_owner", "alex_operations"],
  },
  {
    id: "payment-hold",
    label: "Payment export on hold",
    highlights: [
      { label: "2 open exceptions block ERP batch", href: "/invoice-match" },
      { label: "Midland PO-4471 already cleared", href: "/invoice-match" },
    ],
    roles: ["jordan_accounts", "dana_purchasing", "morgan_owner"],
  },
];

export function taskTilesForRole(roleId: PlatformRoleId): TaskTile[] {
  return ALL_TASKS.filter((t) => t.roles.includes(roleId));
}
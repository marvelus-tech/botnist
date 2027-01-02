import type {
  ApprovalAuditRow,
  ChecklistItem,
  ConnectedSystem,
  LicenseRow,
  PlatformDemoState,
  PlatformRoleId,
  SearchHit,
  TaskTile,
} from "./types";

/** Counts align with demos 1-5 baseline fixtures. */
export function taskTilesForRole(roleId: PlatformRoleId): TaskTile[] {
  const all: TaskTile[] = [
    {
      id: "po-review",
      label: "Customer POs to review",
      count: 2,
      href: "/",
      demoNumber: 1,
      roles: ["dana_purchasing", "morgan_owner"],
    },
    {
      id: "vendor-follow",
      label: "Supplier orders waiting on confirmation",
      count: 3,
      href: "/vendor-follow-ups",
      demoNumber: 2,
      roles: ["dana_purchasing", "morgan_owner"],
    },
    {
      id: "ship-quotes",
      label: "Freight quotes to compare",
      count: 2,
      href: "/shipping-quotes",
      demoNumber: 3,
      roles: ["dana_purchasing", "alex_shop", "morgan_owner"],
    },
    {
      id: "qc-photos",
      label: "QC photo sets due today",
      count: 4,
      href: "/qc-photos",
      demoNumber: 4,
      roles: ["alex_shop", "dana_purchasing", "morgan_owner"],
    },
    {
      id: "invoice-checks",
      label: "Supplier invoices with exceptions",
      count: 2,
      href: "/invoice-match",
      demoNumber: 5,
      roles: ["dana_purchasing", "jordan_accounts", "morgan_owner"],
    },
  ];
  return all.filter((t) => t.roles.includes(roleId));
}

export const SEARCH_INDEX: SearchHit[] = [
  {
    id: "kessler-cust",
    kind: "customer",
    title: "Kessler-Dunn Industrial Supply",
    subtitle: "Fort Wayne distributor · active since 2019",
    href: "/crm",
    queryTokens: ["kessler", "dunn", "kessler-dunn", "industrial"],
  },
  {
    id: "kessler-order",
    kind: "order",
    title: "Order 24-127 · Kessler-Dunn",
    subtitle: "Granary mezzanine · shipped Jan 3, 2027",
    href: "/",
    queryTokens: ["kessler", "24-127", "order", "granary"],
  },
  {
    id: "kessler-qc",
    kind: "photo",
    title: "QC photos · Unit 1 · 24-127",
    subtitle: "12 photos in Customers/Kessler-Dunn/24-127/Unit 1",
    href: "/qc-photos",
    queryTokens: ["kessler", "photo", "qc", "24-127", "unit"],
  },
  {
    id: "kessler-claim",
    kind: "claim",
    title: "Dent claim · door frame 24-127",
    subtitle: "Filed Jan 6, 2027 · awaiting supplier reply",
    href: "/qc-photos",
    queryTokens: ["kessler", "dent", "claim", "24-127"],
  },
  {
    id: "kessler-inv",
    kind: "invoice",
    title: "INV-KD-4419 · freight surcharge",
    subtitle: "Kessler-Dunn · PO-5510 · $78.00 overcharge flagged",
    href: "/invoice-match",
    queryTokens: ["kessler", "invoice", "inv-kd", "freight"],
  },
  {
    id: "tessaro-po",
    kind: "po",
    title: "PO-2219 · Tessaro Precision",
    subtitle: "Rev 2 quote · invoice exception open",
    href: "/invoice-match",
    queryTokens: ["tessaro", "po-2219", "machining"],
  },
  {
    id: "midland-job",
    kind: "job",
    title: "Job 4471 · Midland Steel frames",
    subtitle: "Production slot Jan 8, 2027",
    href: "/invoice-match",
    queryTokens: ["midland", "steel", "4471", "job"],
  },
];

export function initialSystems(): ConnectedSystem[] {
  return [
    {
      id: "erp",
      name: "Global Shop Solutions",
      role: "Financial record",
      lastSyncLabel: "Jan 7, 2027 · 8:12 AM",
      status: "ok",
      readWrite: "Read: orders, receipts, vouchers. Write: payment batches only after human approval in this workspace.",
      erpWritesNote: "Nothing posts to ERP without a named approver on the audit trail.",
    },
    {
      id: "crm",
      name: "HubSpot CRM",
      role: "Customers and jobs",
      lastSyncLabel: "Jan 7, 2027 · 7:58 AM",
      status: "ok",
      readWrite: "Read/write contacts, deals, and job notes.",
    },
    {
      id: "freight",
      name: "FreightView",
      role: "Carrier quotes",
      lastSyncLabel: "Jan 6, 2027 · 4:40 PM",
      status: "stale",
      readWrite: "Read/write quote requests and booked loads.",
    },
    {
      id: "email",
      name: "Microsoft 365",
      role: "Outbound email",
      lastSyncLabel: "Jan 7, 2027 · 9:05 AM",
      status: "ok",
      readWrite: "Read inbox metadata. Write only approved drafts from Outbox.",
    },
    {
      id: "photos",
      name: "SharePoint · Customer folders",
      role: "QC and claim photos",
      lastSyncLabel: "Jan 5, 2027 · 6:22 PM",
      status: "failed",
      readWrite: "Read/write unit folders under Customers/.",
    },
  ];
}

export const LICENSE_BEFORE: LicenseRow[] = [
  { tool: "Salesforce CRM", seats: "8 sales + 2 admin", monthlyUsd: 720, disposition: "replaced" },
  { tool: "CompanyCam", seats: "25 field", monthlyUsd: 375, disposition: "replaced" },
  { tool: "ShipStation carrier portal", seats: "3 shipping", monthlyUsd: 165, disposition: "reduced" },
  { tool: "QuickBooks Online", seats: "4 accounting", monthlyUsd: 320, disposition: "reduced" },
  { tool: "Contractor Foreman scheduling", seats: "15 shop", monthlyUsd: 450, disposition: "replaced" },
  { tool: "HubSpot marketing hub", seats: "5 seats", monthlyUsd: 890, disposition: "replaced" },
  { tool: "Misc. point tools (forms, e-sign)", seats: "varies", monthlyUsd: 420, disposition: "reduced" },
  { tool: "AP automation add-on", seats: "2 accounts", monthlyUsd: 500, disposition: "replaced" },
];

export const LICENSE_AFTER: LicenseRow[] = [
  { tool: "Oakmere workspace (this platform)", seats: "120 staff", monthlyUsd: 2100, disposition: "kept" },
  { tool: "Global Shop Solutions ERP", seats: "18 finance + purchasing", monthlyUsd: 300, disposition: "kept" },
];

export function consolidationMath() {
  const before = LICENSE_BEFORE.reduce((s, r) => s + r.monthlyUsd, 0);
  const after = LICENSE_AFTER.reduce((s, r) => s + r.monthlyUsd, 0);
  const monthlySave = before - after;
  const annualSave = monthlySave * 12;
  const upfrontUsd = 28500; // example build quote, labelled in UI
  const yearOneNet = annualSave - upfrontUsd;
  const paybackMonths = monthlySave > 0 ? Math.ceil(upfrontUsd / monthlySave) : 0;
  return { before, after, monthlySave, annualSave, upfrontUsd, yearOneNet, paybackMonths };
}

export function initialChecklist(): ChecklistItem[] {
  return [
    { id: "c1", team: "Purchasing", task: "Open customer PO PDF and fix a wrong unit price before approve", checked: true },
    { id: "c2", team: "Purchasing", task: "Draft supplier PO and send follow-up when vendor is quiet", checked: true },
    { id: "c3", team: "Shipping", task: "Compare carrier quotes and book freight after approval", checked: true },
    { id: "c4", team: "Shop floor", task: "Scan job tag then shoot unit QC photos into customer folder", checked: true },
    { id: "c5", team: "QC / claims", task: "Share photo gallery when dent claim email arrives", checked: false },
    { id: "c6", team: "Accounts", task: "Match supplier invoice lines to approved quote Rev 2", checked: true },
    { id: "c7", team: "Owner", task: "Review licence consolidation and payback assumptions monthly", checked: false },
  ];
}

export const APPROVAL_AUDIT: ApprovalAuditRow[] = [
  {
    id: "a1",
    whenLabel: "Jan 7, 2027 · 8:04 AM",
    who: "Dana Reeves",
    action: "Approved customer PO GL-1024 for ERP posting",
    record: "Midwest Fabrication PO 7721",
    demo: "Demo 1",
  },
  {
    id: "a2",
    whenLabel: "Jan 7, 2027 · 9:22 AM",
    who: "Dana Reeves",
    action: "Approved supplier follow-up email",
    record: "Greer & Lowe PO-8820",
    demo: "Demo 2",
  },
  {
    id: "a3",
    whenLabel: "Jan 7, 2027 · 10:11 AM",
    who: "Alex Mercer",
    action: "Approved carrier quote request send",
    record: "Granary Lane shipment",
    demo: "Demo 3",
  },
  {
    id: "a4",
    whenLabel: "Jan 7, 2027 · 11:36 AM",
    who: "Dana Reeves",
    action: "Approved QC gallery link to customer",
    record: "Kessler-Dunn 24-127 Unit 1",
    demo: "Demo 4",
  },
  {
    id: "a5",
    whenLabel: "Jan 7, 2027 · 2:48 PM",
    who: "Dana Reeves",
    action: "Approved correction email to supplier",
    record: "Tessaro INV-TP-7712",
    demo: "Demo 5",
  },
  {
    id: "a6",
    whenLabel: "Jan 7, 2027 · 1:15 PM",
    who: "Jordan Ellis",
    action: "Accepted freight surcharge on matched lines",
    record: "Kessler-Dunn INV-KD-4419",
    demo: "Demo 5",
  },
];

export function buildInitialPlatformState(): PlatformDemoState {
  return {
    view: "home",
    roleId: "dana_purchasing",
    searchQuery: "",
    permissionDeniedFlash: null,
    systems: initialSystems(),
    checklist: initialChecklist(),
    companyLabel: "Oakmere Industrial",
  };
}

export function searchHits(query: string): SearchHit[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return SEARCH_INDEX.filter((h) => h.queryTokens.some((t) => t.includes(q) || q.includes(t)));
}
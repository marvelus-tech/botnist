import type { AuditRow, InvoicePair } from "./types";

type SeedRow = Omit<AuditRow, "deltaUsd"> & { deltaUsd?: number; pairId?: string };

const SUPPLIERS = [
  "Midland Steel Supply",
  "Greer & Lowe Fulfillment",
  "Tessaro Precision Machining",
  "Kessler-Dunn Industrial Supply",
  "Redwick Electronics Assembly",
  "Prairie Belt Fasteners",
  "Fort Wayne Fluid Power",
  "Lakeside Pallet & Crate",
  "Calder Point Technical College",
  "Copperline Collision Centers",
] as const;

/** Hand-authored headline rows tied to live demo pairs. */
const ANCHORS: SeedRow[] = [
  {
    id: "aud-midland",
    supplierName: "Midland Steel Supply",
    invoiceNumber: "INV-88421",
    poRef: "PO-4471",
    periodMonth: "Jan 2027",
    status: "matched",
    resolved: true,
    pairId: "pair-a",
  },
  {
    id: "aud-greer",
    supplierName: "Greer & Lowe Fulfillment",
    invoiceNumber: "INV-GL-33910",
    poRef: "PO-8820",
    periodMonth: "Jan 2027",
    status: "overcharge",
    resolved: false,
    pairId: "pair-b",
  },
  {
    id: "aud-tessaro",
    supplierName: "Tessaro Precision Machining",
    invoiceNumber: "INV-TP-7712",
    poRef: "PO-2219",
    periodMonth: "Jan 2027",
    status: "exception",
    resolved: false,
    pairId: "pair-c",
  },
  {
    id: "aud-copper-unpaired",
    supplierName: "Copperline Collision Centers",
    invoiceNumber: "INV-CC-1180",
    poRef: "",
    periodMonth: "Nov 2026",
    status: "unpaired",
    resolved: false,
  },
  {
    id: "aud-copper-unpaired-2",
    supplierName: "Lakeside Pallet & Crate",
    invoiceNumber: "INV-LP-2244",
    poRef: "",
    periodMonth: "Dec 2026",
    status: "unpaired",
    resolved: false,
  },
];

function monthForIndex(i: number): string {
  if (i < 12) return "Nov 2026";
  if (i < 26) return "Dec 2026";
  return "Jan 2027";
}

function synthRows(): SeedRow[] {
  const out: SeedRow[] = [...ANCHORS];
  let n = 1000;
  const templates: Array<{ status: AuditRow["status"]; delta?: number; resolved: boolean }> = [
    { status: "matched", delta: 0, resolved: true },
    { status: "matched", delta: 0, resolved: true },
    { status: "matched", delta: 0, resolved: true },
    { status: "overcharge", delta: 42.5, resolved: true },
    { status: "overcharge", delta: 118.0, resolved: true },
    { status: "overcharge", delta: 390.0, resolved: false },
    { status: "exception", delta: -65.0, resolved: true },
    { status: "exception", delta: 28.0, resolved: false },
  ];
  for (let i = 0; i < 35; i++) {
    const supplier = SUPPLIERS[i % SUPPLIERS.length]!;
    const tpl = templates[i % templates.length]!;
    const month = monthForIndex(i);
    out.push({
      id: `aud-synth-${i}`,
      supplierName: supplier,
      invoiceNumber: `INV-${10000 + n}`,
      poRef: `PO-${4400 + i}`,
      periodMonth: month,
      status: tpl.status,
      resolved: tpl.resolved,
      deltaUsd: tpl.delta ?? 0,
    });
    n += 1;
  }
  return out;
}

export function buildAuditRows(pairs: InvoicePair[]): AuditRow[] {
  const pairByInv = new Map(pairs.map((p) => [p.invoice.reference, p]));
  const pairById = new Map(pairs.map((p) => [p.id, p]));

  return synthRows().map((seed) => {
    const pair =
      (seed.pairId ? pairById.get(seed.pairId) : undefined) ??
      pairByInv.get(seed.invoiceNumber);
    const deltaUsd = pair ? pair.summary.totalDeltaUsd : (seed.deltaUsd ?? 0);
    let status = seed.status;
    if (pair) {
      if (pair.summary.allMatched && pair.resolution === "approved") status = "matched";
      else if (pair.summary.totalDeltaUsd > 0 && !pair.summary.allMatched) status = "overcharge";
      else if (!pair.summary.allMatched) status = "exception";
    }
    return {
      id: seed.id,
      supplierName: seed.supplierName,
      invoiceNumber: seed.invoiceNumber,
      poRef: seed.poRef,
      periodMonth: seed.periodMonth,
      status,
      deltaUsd,
      resolved: seed.resolved,
    };
  });
}

export const AUDIT_MONTHS = ["Nov 2026", "Dec 2026", "Jan 2027"] as const;

export function auditStatsFromRows(rows: AuditRow[]) {
  const matched = rows.filter((r) => r.status === "matched").length;
  const overchargeRows = rows.filter((r) => r.status === "overcharge" || r.deltaUsd > 0);
  const overRecoveredUsd = overchargeRows
    .filter((r) => r.resolved && r.deltaUsd > 0)
    .reduce((s, r) => s + r.deltaUsd, 0);
  const hoursSaved = (matched * 12) / 60;
  const unpaired = rows.filter((r) => r.status === "unpaired").length;
  return {
    matched,
    overchargeCount: overchargeRows.length,
    overRecoveredUsd,
    hoursSaved: hoursSaved.toFixed(1),
    unpaired,
    invoiceCount: rows.length,
  };
}
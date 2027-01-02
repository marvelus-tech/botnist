import type { AuditRow, InvoicePair } from "./types";

type SeedRow = Omit<AuditRow, "deltaUsd"> & { deltaUsd?: number; pairId?: string };

const SUPPLIERS_ROTATION = [
  "Kessler-Dunn Industrial Supply",
  "Redwick Electronics Assembly",
  "Prairie Belt Fasteners",
  "Fort Wayne Fluid Power",
  "Calder Point Technical College",
  "Midland Steel Supply",
] as const;

/** 40 rows: ~31 matched, 5 overcharge ($390 + surcharges), 1 duplicate, 1 exception (Tessaro), 2 unpaired. */
function allSeedRows(): SeedRow[] {
  const matched: SeedRow[] = [];
  let inv = 11001;
  for (let i = 0; i < 30; i++) {
    matched.push({
      id: `aud-m-${i}`,
      supplierName: SUPPLIERS_ROTATION[i % SUPPLIERS_ROTATION.length]!,
      invoiceNumber: `INV-${inv++}`,
      poRef: `PO-${5200 + i}`,
      periodMonth: i < 10 ? "Nov 2026" : i < 20 ? "Dec 2026" : "Jan 2027",
      status: "matched",
      resolved: true,
      deltaUsd: 0,
    });
  }

  const overExtras: SeedRow[] = [
    {
      id: "aud-oc-freight",
      supplierName: "Kessler-Dunn Industrial Supply",
      invoiceNumber: "INV-KD-4419",
      poRef: "PO-5510",
      periodMonth: "Dec 2026",
      status: "overcharge",
      resolved: true,
      deltaUsd: 78.0,
    },
    {
      id: "aud-oc-fuel",
      supplierName: "Redwick Electronics Assembly",
      invoiceNumber: "INV-RE-8821",
      poRef: "PO-9902",
      periodMonth: "Dec 2026",
      status: "overcharge",
      resolved: true,
      deltaUsd: 52.4,
    },
    {
      id: "aud-oc-freight2",
      supplierName: "Prairie Belt Fasteners",
      invoiceNumber: "INV-PB-3308",
      poRef: "PO-6120",
      periodMonth: "Jan 2027",
      status: "overcharge",
      resolved: false,
      deltaUsd: 45.0,
    },
    {
      id: "aud-oc-fuel2",
      supplierName: "Fort Wayne Fluid Power",
      invoiceNumber: "INV-FW-1192",
      poRef: "PO-7088",
      periodMonth: "Jan 2027",
      status: "overcharge",
      resolved: false,
      deltaUsd: 37.6,
    },
  ];

  return [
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
      id: "aud-greer-dup",
      supplierName: "Greer & Lowe Fulfillment",
      invoiceNumber: "INV-GL-33910-DUP",
      poRef: "PO-8820",
      periodMonth: "Jan 2027",
      status: "duplicate",
      resolved: false,
      deltaUsd: 0,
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
      deltaUsd: 0,
    },
    {
      id: "aud-lakeside-unpaired",
      supplierName: "Lakeside Pallet & Crate",
      invoiceNumber: "INV-LP-2244",
      poRef: "",
      periodMonth: "Dec 2026",
      status: "unpaired",
      resolved: false,
      deltaUsd: 0,
    },
    ...matched,
    ...overExtras,
  ];
}

export function buildAuditRows(pairs: InvoicePair[]): AuditRow[] {
  const pairByInv = new Map(pairs.map((p) => [p.invoice.reference, p]));
  const pairById = new Map(pairs.map((p) => [p.id, p]));

  return allSeedRows().map((seed) => {
    if (seed.status === "unpaired" || seed.status === "duplicate") {
      return {
        id: seed.id,
        supplierName: seed.supplierName,
        invoiceNumber: seed.invoiceNumber,
        poRef: seed.poRef,
        periodMonth: seed.periodMonth,
        status: seed.status,
        deltaUsd: seed.deltaUsd ?? 0,
        resolved: seed.resolved,
      };
    }

    const pair =
      (seed.pairId ? pairById.get(seed.pairId) : undefined) ??
      pairByInv.get(seed.invoiceNumber);
    const deltaUsd = pair ? pair.summary.totalDeltaUsd : (seed.deltaUsd ?? 0);
    let status = seed.status;
    if (pair && seed.pairId) {
      if (seed.pairId === "pair-b") status = "overcharge";
      else if (seed.pairId === "pair-c") status = "exception";
      else if (pair.summary.allMatched) status = "matched";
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
  const overchargeRows = rows.filter((r) => r.status === "overcharge");
  const overchargeCount = overchargeRows.length;
  const overchargeTotalUsd = overchargeRows.reduce((s, r) => s + r.deltaUsd, 0);
  const overRecoveredUsd = overchargeRows
    .filter((r) => r.resolved && r.deltaUsd > 0)
    .reduce((s, r) => s + r.deltaUsd, 0);
  const hoursSaved = (matched * 12) / 60;
  const unpaired = rows.filter((r) => r.status === "unpaired").length;
  return {
    matched,
    overchargeCount,
    overchargeTotalUsd,
    overRecoveredUsd,
    hoursSaved: hoursSaved.toFixed(1),
    unpaired,
    invoiceCount: rows.length,
  };
}
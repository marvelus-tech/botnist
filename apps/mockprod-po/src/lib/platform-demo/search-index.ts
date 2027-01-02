import {
  atShipPhotos,
  buildInitialQcPhotoDemoState,
  jobFolderPath,
} from "@/lib/qc-photo-demo/fixtures";
import { buildInvoicePairs } from "@/lib/invoice-match-demo/fixtures";
import type { PlatformRoleId, SearchHit } from "./types";

/** Jan 7, 2027 workspace demo day: dent claim (Jan 21) excluded from default index. */
export function buildSearchIndex(): SearchHit[] {
  const qc = buildInitialQcPhotoDemoState();
  const kJob = qc.jobs.find((j) => j.jobNumber === "24-127")!;
  const atShipCount = atShipPhotos(kJob, 1).length;
  const folder = jobFolderPath(kJob, 1);
  const pairs = buildInvoicePairs();
  const greer = pairs.find((p) => p.id === "pair-b")!;
  const tessaro = pairs.find((p) => p.id === "pair-c")!;

  return [
    {
      id: "kessler-cust",
      kind: "customer",
      title: "Kessler-Dunn Industrial Supply",
      subtitle: "Customer · utility carts and industrial racks",
      href: "/crm",
      queryTokens: ["kessler", "dunn", "kessler-dunn", "industrial"],
      roles: ["dana_purchasing", "alex_operations", "jordan_accounts", "morgan_owner", "luis_shop"],
    },
    {
      id: "kessler-job",
      kind: "job",
      title: "Job 24-127 · utility cart UC-4824-3",
      subtitle: "1 unit for Kessler-Dunn · QC folder ready",
      href: "/qc-photos",
      queryTokens: ["kessler", "24-127", "job", "cart", "uc-4824"],
      roles: ["dana_purchasing", "alex_operations", "morgan_owner", "luis_shop"],
    },
    {
      id: "kessler-qc",
      kind: "photo",
      title: "QC photos · 24-127 unit 1",
      subtitle: `${atShipCount} at-ship photos in ${folder} (8 files with tag)`,
      href: "/qc-photos",
      queryTokens: ["kessler", "photo", "qc", "24-127", "unit", "folder"],
      roles: ["dana_purchasing", "alex_operations", "morgan_owner", "luis_shop"],
    },
    {
      id: "kessler-inv",
      kind: "invoice",
      title: "INV-KD-4419 · Kessler-Dunn Industrial Supply",
      subtitle: "PO-5510 · freight surcharge exception (accounts)",
      href: "/invoice-match",
      queryTokens: ["kessler", "invoice", "inv-kd", "freight", "5510"],
      roles: ["dana_purchasing", "jordan_accounts", "morgan_owner"],
    },
    {
      id: "greer-inv",
      kind: "invoice",
      title: `${greer.invoice.reference} · ${greer.supplierName}`,
      subtitle: `${greer.poRef} · upright frame overcharge open`,
      href: "/invoice-match",
      queryTokens: ["greer", "inv-gl", "8820", "invoice"],
      roles: ["dana_purchasing", "jordan_accounts", "morgan_owner"],
    },
    {
      id: "tessaro-inv",
      kind: "invoice",
      title: `${tessaro.invoice.reference} · ${tessaro.supplierName}`,
      subtitle: `${tessaro.poRef} · Rev 2 quote comparison open`,
      href: "/invoice-match",
      queryTokens: ["tessaro", "inv-tp", "2219", "invoice"],
      roles: ["dana_purchasing", "jordan_accounts", "morgan_owner"],
    },
    {
      id: "midland-po",
      kind: "po",
      title: "PO-4471 · Midland Steel Supply",
      subtitle: "Matched invoice INV-88421 · ready to pay",
      href: "/invoice-match",
      queryTokens: ["midland", "4471", "steel", "midland"],
      roles: ["dana_purchasing", "jordan_accounts", "morgan_owner"],
    },
  ];
}

export function searchHitsForRole(query: string, roleId: PlatformRoleId): SearchHit[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const allowed = (h: SearchHit) => !h.roles || h.roles.includes(roleId);
  return buildSearchIndex()
    .filter(allowed)
    .filter((h) => h.queryTokens.some((t) => t.includes(q) || q.includes(t)));
}
import type { DemoScenarioId } from "@/lib/demo-scenarios";
import { money } from "@/lib/po-totals";
import { extractedForSample } from "@/lib/demo-samples";
import { fixtureForScenario } from "@/lib/demo-fixtures";

export interface DemoInboxRow {
  id: string;
  sender: string;
  poNumber: string;
  company: string;
  amount: string;
  timeAgo: string;
  attachmentName: string;
  sampleId?: string;
  scenario?: DemoScenarioId;
  /** Shown greyed until reset */
  seedProcessed?: boolean;
}

export const DEMO_INBOX_ROWS: DemoInboxRow[] = [
  {
    id: "in-midwest",
    sender: "chris.nolan@midwestfab.example",
    poNumber: "MWF-7721",
    company: "Midwest Fabrication LLC",
    amount: money(extractedForSample("midwest-clean")?.total ?? 0),
    timeAgo: "4m",
    attachmentName: "mockprod-midwest-fabrication-po-7721.pdf",
    sampleId: "midwest-clean",
  },
  {
    id: "in-harbor",
    sender: "jlee@harborlog.example",
    poNumber: "HLI-4418",
    company: "Harbor Logistics Inc",
    amount: money(extractedForSample("harbor-scan")?.total ?? 0),
    timeAgo: "12m",
    attachmentName: "mockprod-harbor-logistics-po-4418-scan.pdf",
    sampleId: "harbor-scan",
  },
  {
    id: "in-tcb",
    sender: "dana.reeves@testcompanyb.example",
    poNumber: "TCB-10482",
    company: "Test Company B",
    amount: money(extractedForSample("tcb-email")?.total ?? 0),
    timeAgo: "18m",
    attachmentName: "(email body)",
    sampleId: "tcb-email",
  },
  {
    id: "in-ridge",
    sender: "orders@ridgecast.example",
    poNumber: "RCI-9033",
    company: "Ridge Cast Industries",
    amount: money(extractedForSample("ridge-legacy")?.total ?? 0),
    timeAgo: "26m",
    attachmentName: "ridge-po-9033.txt.pdf",
    sampleId: "ridge-legacy",
  },
  {
    id: "in-disc",
    sender: "ap@northgrid.example",
    poNumber: "NG-5520",
    company: "Northgrid Supply",
    amount: money(fixtureForScenario("total-discrepancy").extracted.total),
    timeAgo: "31m",
    attachmentName: "northgrid-po-5520.pdf",
    scenario: "total-discrepancy",
  },
  {
    id: "in-ship",
    sender: "chris.nolan@midwestfab.example",
    poNumber: "7721-MST",
    company: "Midwest Fabrication LLC",
    amount: money(fixtureForScenario("missing-ship-to").extracted.total),
    timeAgo: "38m",
    attachmentName: "midwest-po-no-shipto.pdf",
    scenario: "missing-ship-to",
  },
  {
    id: "in-erp",
    sender: "chris.nolan@midwestfab.example",
    poNumber: "7721-ERP",
    company: "Midwest Fabrication LLC",
    amount: money(fixtureForScenario("erp-failure").extracted.total),
    timeAgo: "1h",
    attachmentName: "mockprod-midwest-fabrication-po-7721.pdf",
    scenario: "erp-failure",
  },
  {
    id: "in-dup",
    sender: "chris.nolan@midwestfab.example",
    poNumber: fixtureForScenario("duplicate-po").extracted.po_number,
    company: "Midwest Fabrication LLC",
    amount: money(fixtureForScenario("duplicate-po").extracted.total),
    timeAgo: "1h",
    attachmentName: "midwest-po-3310.pdf",
    scenario: "duplicate-po",
    seedProcessed: true,
  },
];

export const INBOX_STORAGE_KEY = "mockprod-demo-inbox-processed";

/** Fired after Reset demo clears inbox session state. */
export const INBOX_RESET_EVENT = "mockprod-inbox-reset";
export const UPLOADS_HOUR_KEY = "mockprod-uploads-hour";
export const PRESENTER_KEY = "mockprod-presenter-mode";
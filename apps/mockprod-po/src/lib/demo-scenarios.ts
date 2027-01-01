export type DemoScenarioId =
  | "happy"
  | "bad-file"
  | "missing-ship-to"
  | "erp-failure"
  | "low-confidence"
  | "duplicate-po"
  | "review-queue"
  | "total-discrepancy";

export interface DemoScenarioMeta {
  id: DemoScenarioId;
  label: string;
  blurb: string;
  /** Shown when the scenario ends in the review queue */
  isErrorDemo: boolean;
}

export const DEMO_SCENARIOS: DemoScenarioMeta[] = [
  {
    id: "happy",
    label: "Normal path",
    blurb: "Clean PO from Midwest Fabrication. Edit a quantity, then approve.",
    isErrorDemo: false,
  },
  {
    id: "bad-file",
    label: "Unreadable file",
    blurb: "Try an unsupported upload. Nothing is created.",
    isErrorDemo: true,
  },
  {
    id: "missing-ship-to",
    label: "Missing ship-to",
    blurb: "Delivery address did not come through. Approval stays off until you fix it.",
    isErrorDemo: true,
  },
  {
    id: "erp-failure",
    label: "ERP timeout",
    blurb: "Approval succeeds in the app but ERP save times out. Retry without duplicating the order.",
    isErrorDemo: true,
  },
  {
    id: "low-confidence",
    label: "Uncertain part number",
    blurb: "One line could be two catalog SKUs. You must pick before filing.",
    isErrorDemo: true,
  },
  {
    id: "duplicate-po",
    label: "Duplicate PO",
    blurb: "Same customer PO number is already in the system.",
    isErrorDemo: true,
  },
  {
    id: "review-queue",
    label: "Held for review",
    blurb: "Several checks failed. The order waits in the queue until a person resolves them.",
    isErrorDemo: true,
  },
  {
    id: "total-discrepancy",
    label: "Total mismatch",
    blurb: "PO header total does not match lines. Fix before approve.",
    isErrorDemo: true,
  },
];

export const SAMPLE_PDF_FILENAME =
  "mockprod-midwest-fabrication-po-7721.pdf";

export type DemoStartPayload =
  | { sampleId: string; scenario?: "happy" }
  | { scenario: DemoScenarioId };
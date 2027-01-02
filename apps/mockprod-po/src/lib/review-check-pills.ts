import type { ValidationChip } from "@/lib/types";
import type { DemoScenarioId } from "@/lib/demo-scenarios";
import { fixtureForScenario } from "@/lib/demo-fixtures";
import { isolateDemoValidationChips } from "@/lib/demo-validation";
import { approvalBlocked, validatePurchaseOrder } from "@/lib/validation";

/** IDs rendered in the pipeline review modal (must match CheckPillsRow). */
export const REVIEW_CHECK_PILL_IDS = [
  "MATH",
  "PART",
  "PRICE",
  "CUSTOMER",
  "SHIP_DATE",
  "SHIP_TO",
  "DUPLICATE",
  "CONFIDENCE",
] as const;

export function visibleReviewChips(
  chips: ValidationChip[],
): ValidationChip[] {
  const byId = new Map(chips.map((c) => [c.id, c]));
  return REVIEW_CHECK_PILL_IDS.map((id) => byId.get(id)).filter(
    Boolean,
  ) as ValidationChip[];
}

export function blockingHasVisibleNonPass(chips: ValidationChip[]): boolean {
  if (!approvalBlocked(chips)) return true;
  return visibleReviewChips(chips).some((c) => c.status !== "pass");
}

const ERROR_SCENARIOS: DemoScenarioId[] = [
  "missing-ship-to",
  "low-confidence",
  "duplicate-po",
  "total-discrepancy",
  "review-queue",
];

const SEEDED_PARTS = (() => {
  const parts: { part_number: string; list_price: number }[] = [];
  for (let n = 1; n <= 20; n += 1) {
    parts.push({
      part_number: `OC-CART-${String(n).padStart(2, "0")}`,
      list_price: 450 + n * 12.5,
    });
  }
  for (let n = 48; n <= 72; n += 2) {
    parts.push({
      part_number: `OC-SHELF-${n}`,
      list_price: 280 + n * 8,
    });
  }
  return parts;
})();

/** Regression: blocked approve ⇒ at least one visible pill is not green. */
export function chipsForErrorScenario(
  scenario: DemoScenarioId,
  duplicateMatches: { id: string; status: string }[] = [],
): ValidationChip[] {
  const { extracted } = fixtureForScenario(scenario);
  const customers = [
    { name: "Midwest Fabrication LLC" },
    { name: "Test Company B" },
    { name: "Northgrid Supply" },
    { name: "Harbor Logistics Inc" },
  ];
  const raw = validatePurchaseOrder(extracted, SEEDED_PARTS, customers, {
    duplicateMatches:
      scenario === "duplicate-po"
        ? duplicateMatches.length
          ? duplicateMatches
          : [{ id: "seed-order-id", status: "done" }]
        : [],
  });
  return isolateDemoValidationChips(raw, scenario);
}

export function auditErrorScenarioBlockingVisibility(
  scenario: DemoScenarioId,
): void {
  if (!ERROR_SCENARIOS.includes(scenario)) return;
  const chips = chipsForErrorScenario(scenario);
  if (!approvalBlocked(chips)) {
    throw new Error(`${scenario}: expected approval to be blocked`);
  }
  if (!blockingHasVisibleNonPass(chips)) {
    throw new Error(
      `${scenario}: approve blocked but no visible check pill is non-green`,
    );
  }
}
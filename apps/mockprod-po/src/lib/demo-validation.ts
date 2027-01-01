import type { DemoScenarioId } from "@/lib/demo-scenarios";
import type { ValidationChip } from "@/lib/types";

const SOLO_FAIL: Partial<Record<DemoScenarioId, string | null>> = {
  "missing-ship-to": "SHIP_TO",
  "low-confidence": "CONFIDENCE",
  "duplicate-po": "DUPLICATE",
  "erp-failure": null,
  "total-discrepancy": "MATH",
};

/** One failing chip per isolated error demo; review-queue keeps every real result. */
export function isolateDemoValidationChips(
  chips: ValidationChip[],
  scenario: DemoScenarioId | undefined,
): ValidationChip[] {
  if (!scenario || scenario === "happy" || scenario === "review-queue") {
    return chips;
  }

  const focusId = SOLO_FAIL[scenario];
  if (focusId === null) {
    return chips.map((c) =>
      c.status === "pass"
        ? c
        : {
            ...c,
            status: "pass" as const,
            detail: "Passes for this demo path.",
          },
    );
  }

  if (!focusId) return chips;

  return chips.map((c) => {
    if (c.id === focusId) return c;
    if (c.status === "pass") return c;
    return {
      ...c,
      status: "pass" as const,
      detail: "Passes for this demo path.",
    };
  });
}

export function shouldRunDuplicateCheck(scenario: DemoScenarioId | undefined): boolean {
  return scenario === "duplicate-po";
}
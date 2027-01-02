import assert from "node:assert/strict";
import test from "node:test";
import { DEMO_SAMPLE_POS } from "@/lib/demo-samples";
import { fixtureForScenario } from "@/lib/demo-fixtures";
import { customerLetterheadTagline } from "@/lib/po-letterhead";

test("demo customers each have a unique letterhead tagline", () => {
  const customers = new Set<string>(DEMO_SAMPLE_POS.map((s) => s.customer));
  customers.add(fixtureForScenario("review-queue").extracted.customer_name);
  customers.add(fixtureForScenario("total-discrepancy").extracted.customer_name);
  const taglines = [...customers].map((name) => customerLetterheadTagline(name));
  assert.equal(new Set(taglines).size, customers.size);
  assert.notEqual(
    customerLetterheadTagline("Cascade Retail Group"),
    customerLetterheadTagline("Midwest Fabrication LLC"),
  );
});
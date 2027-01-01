import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

const root = join(import.meta.dirname, "../../seed-assets/sample-pos");

describe("sample PO seed assets", () => {
  const required = [
    "mockprod-midwest-fabrication-po-7721.pdf",
    "mockprod-harbor-logistics-po-4418-scan.pdf",
    "mockprod-test-company-b-po-10482-email.pdf",
    "ridge-po-9033.txt.pdf",
  ];

  for (const file of required) {
    it(`includes ${file}`, () => {
      assert.ok(existsSync(join(root, file)), `missing ${file}`);
    });
  }
});
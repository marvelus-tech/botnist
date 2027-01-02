import { readFile } from "node:fs/promises";
import path from "node:path";
import { applyExtractionToOrder } from "@/lib/apply-extraction";
import { fixtureForScenario } from "@/lib/demo-fixtures";
import { extractedForSample, getSampleById } from "@/lib/demo-samples";
import type { DemoScenarioId } from "@/lib/demo-scenarios";
import { SAMPLE_PDF_FILENAME } from "@/lib/demo-scenarios";
import { ensureDuplicateSeedOrder } from "@/lib/demo-seed-duplicate";
import { logActivity, logPipeline } from "@/lib/audit";
import { createAdminClient } from "@/lib/supabase/admin";
import { DEMO_ORG_ID } from "@/lib/types";

const SCENARIOS: DemoScenarioId[] = [
  "happy",
  "missing-ship-to",
  "erp-failure",
  "low-confidence",
  "duplicate-po",
  "review-queue",
  "total-discrepancy",
];

export type StartDemoOrderInput = {
  scenario?: DemoScenarioId;
  sampleId?: string;
};

export async function startDemoPurchaseOrder(
  userId: string,
  input: StartDemoOrderInput = {},
): Promise<{ id: string; scenario: DemoScenarioId }> {
  const scenario = (input.scenario ?? "happy") as DemoScenarioId;
  if (!SCENARIOS.includes(scenario)) {
    throw new Error("Unknown scenario");
  }
  const sample = input.sampleId ? getSampleById(input.sampleId) : null;
  if (input.sampleId && !sample) {
    throw new Error("Unknown sample");
  }

  if (scenario === "duplicate-po") {
    await ensureDuplicateSeedOrder(userId);
  }

  const pdfFile = sample?.storageFile ?? SAMPLE_PDF_FILENAME;
  const pdfPath = path.join(process.cwd(), "seed-assets/sample-pos", pdfFile);
  const buffer = await readFile(pdfPath);

  const admin = createAdminClient();
  const poId = crypto.randomUUID();
  const storagePath = `${DEMO_ORG_ID}/${poId}/${pdfFile.replace(/[^a-zA-Z0-9._-]/g, "_")}`;

  const { error: uploadError } = await admin.storage
    .from("po-pdfs")
    .upload(storagePath, buffer, {
      contentType: "application/pdf",
      upsert: false,
    });
  if (uploadError) throw new Error(uploadError.message);

  const { error: insertError } = await admin.from("purchase_orders").insert({
    id: poId,
    org_id: DEMO_ORG_ID,
    status: "reading",
    pdf_storage_path: storagePath,
    uploaded_by: userId,
  });
  if (insertError) throw new Error(insertError.message);

  await logActivity(userId, "demo_start", "purchase_order", poId, {
    scenario,
  });
  await logPipeline(poId, "intake", "complete", `Demo scenario: ${scenario}`);

  let extracted =
    sample && scenario === "happy"
      ? extractedForSample(sample.id)!
      : fixtureForScenario(scenario).extracted;
  extracted._demo = {
    ...extracted._demo,
    scenario,
    sampleId: sample?.id ?? extracted._demo?.sampleId,
    sourceFormat: sample?.format ?? extracted._demo?.sourceFormat,
  };

  await applyExtractionToOrder(poId, extracted, {
    aiReadMs: scenario === "happy" ? 1800 : 2100,
    pipelineMessage: "Fields extracted (demo fixture for consistent timing)",
  });

  return { id: poId, scenario };
}
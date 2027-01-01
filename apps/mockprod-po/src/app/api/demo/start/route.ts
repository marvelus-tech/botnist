import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { applyExtractionToOrder } from "@/lib/apply-extraction";
import { fixtureForScenario } from "@/lib/demo-fixtures";
import { extractedForSample, getSampleById } from "@/lib/demo-samples";
import type { DemoScenarioId } from "@/lib/demo-scenarios";
import { SAMPLE_PDF_FILENAME } from "@/lib/demo-scenarios";
import { ensureDuplicateSeedOrder } from "@/lib/demo-seed-duplicate";
import { logActivity, logPipeline } from "@/lib/audit";
import { createClient } from "@/lib/supabase/server";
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

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as { scenario?: string; sampleId?: string };
  const scenario = (body.scenario ?? "happy") as DemoScenarioId;
  if (!SCENARIOS.includes(scenario)) {
    return NextResponse.json({ error: "Unknown scenario" }, { status: 400 });
  }
  const sample = body.sampleId ? getSampleById(body.sampleId) : null;
  if (body.sampleId && !sample) {
    return NextResponse.json({ error: "Unknown sample" }, { status: 400 });
  }

  if (scenario === "duplicate-po") {
    await ensureDuplicateSeedOrder(user.id);
  }

  const pdfFile = sample?.storageFile ?? SAMPLE_PDF_FILENAME;
  const pdfPath = path.join(process.cwd(), "seed-assets/sample-pos", pdfFile);
  let buffer: Buffer;
  try {
    buffer = await readFile(pdfPath);
  } catch {
    return NextResponse.json(
      { error: "Sample PDF is missing from the deployment bundle." },
      { status: 500 },
    );
  }

  const admin = createAdminClient();
  const poId = crypto.randomUUID();
  const storagePath = `${DEMO_ORG_ID}/${poId}/${pdfFile.replace(/[^a-zA-Z0-9._-]/g, "_")}`;

  const { error: uploadError } = await admin.storage
    .from("po-pdfs")
    .upload(storagePath, buffer, {
      contentType: "application/pdf",
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 500 });
  }

  const { error: insertError } = await admin.from("purchase_orders").insert({
    id: poId,
    org_id: DEMO_ORG_ID,
    status: "reading",
    pdf_storage_path: storagePath,
    uploaded_by: user.id,
  });

  if (insertError) {
    return NextResponse.json({ error: insertError.message }, { status: 500 });
  }

  await logActivity(user.id, "demo_start", "purchase_order", poId, {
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

  return NextResponse.json({ id: poId, scenario });
}
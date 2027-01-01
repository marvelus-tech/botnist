import { NextResponse } from "next/server";
import type { DemoScenarioId } from "@/lib/demo-scenarios";
import { startDemoPurchaseOrder } from "@/lib/demo-start-order";
import { createClient } from "@/lib/supabase/server";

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

  try {
    const result = await startDemoPurchaseOrder(user.id, {
      scenario,
      sampleId: body.sampleId,
    });
    return NextResponse.json({ id: result.id, scenario: result.scenario });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Could not start demo";
    const status =
      message === "Unknown scenario" || message === "Unknown sample"
        ? 400
        : message.includes("missing")
          ? 500
          : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
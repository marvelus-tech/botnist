import { hasFullDemoConfig, missingEnvLabels } from "@/lib/env";
import { NextResponse } from "next/server";

export function GET() {
  const demoReady = hasFullDemoConfig();
  return NextResponse.json({
    ok: true,
    demoReady,
    missingEnv: demoReady ? [] : missingEnvLabels(),
  });
}
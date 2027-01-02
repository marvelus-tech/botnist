import { NextResponse } from "next/server";
import { buildInitialPlatformState } from "@/lib/platform-demo/fixtures";

export async function POST() {
  return NextResponse.json(buildInitialPlatformState());
}

export async function GET() {
  return NextResponse.json(buildInitialPlatformState());
}
import { NextResponse } from "next/server";
import { buildInitialInvoiceMatchState } from "@/lib/invoice-match-demo/fixtures";

export async function POST() {
  return NextResponse.json(buildInitialInvoiceMatchState());
}
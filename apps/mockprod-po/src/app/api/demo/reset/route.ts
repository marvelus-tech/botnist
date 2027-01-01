import { NextResponse } from "next/server";
import { seedShowcaseDoneOrder } from "@/lib/demo-showcase";
import { createClient } from "@/lib/supabase/server";

/** Clears client session keys and seeds one completed showcase PO. */
export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const showcaseOrderId = await seedShowcaseDoneOrder(user.id);
  return NextResponse.json({ ok: true, showcaseOrderId });
}
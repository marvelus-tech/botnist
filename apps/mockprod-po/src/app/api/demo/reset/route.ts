import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Clears client session keys; optional server noop so the route is always callable. */
export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ ok: true });
}
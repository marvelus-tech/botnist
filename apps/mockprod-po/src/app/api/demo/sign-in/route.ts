import { NextResponse } from "next/server";
import { getDemoLoginHint, isPreviewDeployment } from "@/lib/demo-login";
import { createClient } from "@/lib/supabase/server";

/** Server-only sign-in for preview demos. Credentials never sent to the browser. */
export async function POST() {
  if (!isPreviewDeployment()) {
    return NextResponse.json({ error: "Not available" }, { status: 403 });
  }
  const hint = getDemoLoginHint();
  if (!hint) {
    return NextResponse.json(
      { error: "Demo sign-in is not configured on this deployment." },
      { status: 503 },
    );
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: hint.email,
    password: hint.password,
  });
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 401 });
  }
  return NextResponse.json({ ok: true });
}
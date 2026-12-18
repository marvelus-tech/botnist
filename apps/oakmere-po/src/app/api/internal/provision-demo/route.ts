import { canProvisionDemoUser } from "@/lib/demo-login";
import { provisionDemoAuthUser } from "@/lib/provision-demo-auth";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  if (process.env.VERCEL_ENV === "production") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (!canProvisionDemoUser()) {
    return NextResponse.json(
      { error: "Demo provisioning is not configured" },
      { status: 503 },
    );
  }

  const expected = process.env.DEMO_PROVISION_SECRET;
  const auth = req.headers.get("authorization");
  const token = auth?.startsWith("Bearer ") ? auth.slice(7) : null;
  if (!token || token !== expected) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await provisionDemoAuthUser();
    return NextResponse.json({ ok: true, ...result });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Provisioning failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
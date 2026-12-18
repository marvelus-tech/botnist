import { canProvisionDemoUser } from "@/lib/demo-login";
import { provisionDemoAuthUser } from "@/lib/provision-demo-auth";
import { NextResponse } from "next/server";

function authorizeProvision(req: Request): boolean {
  const expected = process.env.DEMO_PROVISION_SECRET;
  if (!expected) return false;

  const auth = req.headers.get("authorization");
  const bearer = auth?.startsWith("Bearer ") ? auth.slice(7) : null;
  const query = new URL(req.url).searchParams.get("token");
  return bearer === expected || query === expected;
}

async function runProvision() {
  try {
    const result = await provisionDemoAuthUser();
    return NextResponse.json({ ok: true, ...result });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Provisioning failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/** GET allowed for Vercel-authenticated fetch smoke only (token query, Preview). */
export async function GET(req: Request) {
  if (process.env.VERCEL_ENV === "production") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (!canProvisionDemoUser()) {
    return NextResponse.json(
      { error: "Demo provisioning is not configured" },
      { status: 503 },
    );
  }
  if (!authorizeProvision(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return runProvision();
}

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
  if (!authorizeProvision(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return runProvision();
}
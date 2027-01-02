import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { checkUploadRateLimit } from "@/lib/rate-limit";
import { logActivity, logPipeline } from "@/lib/audit";
import { DEMO_ORG_ID } from "@/lib/types";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rate = checkUploadRateLimit(user.id);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: "Upload rate limit exceeded (50 per hour).",
        resetAt: rate.resetAt.toISOString(),
      },
      { status: 429 },
    );
  }

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      {
        error:
          "We could not read this file. Upload a PDF, image, or email, or enter the order manually.",
      },
      { status: 400 },
    );
  }
  if (file.type !== "application/pdf") {
    return NextResponse.json(
      {
        error:
          "We could not read this file. Upload a PDF, image, or email, or enter the order manually.",
      },
      { status: 400 },
    );
  }

  const admin = createAdminClient();
  const poId = crypto.randomUUID();
  const storagePath = `${DEMO_ORG_ID}/${poId}/${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error: uploadError } = await admin.storage
    .from("po-pdfs")
    .upload(storagePath, buffer, {
      contentType: "application/pdf",
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json(
      { error: uploadError.message },
      { status: 500 },
    );
  }

  const { data: po, error: insertError } = await admin
    .from("purchase_orders")
    .insert({
      id: poId,
      org_id: DEMO_ORG_ID,
      status: "reading",
      pdf_storage_path: storagePath,
      uploaded_by: user.id,
    })
    .select("id")
    .single();

  if (insertError || !po) {
    return NextResponse.json(
      { error: insertError?.message ?? "Failed to create PO" },
      { status: 500 },
    );
  }

  await logActivity(user.id, "po_upload", "purchase_order", poId, {
    filename: file.name,
    storagePath,
  });
  await logPipeline(poId, "intake", "complete", "PO PDF stored");

  return NextResponse.json({ id: po.id });
}
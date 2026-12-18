import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { DEMO_ORG_ID } from "@/lib/types";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const admin = createAdminClient();
  const { data: po } = await admin
    .from("purchase_orders")
    .select("pdf_storage_path")
    .eq("id", id)
    .eq("org_id", DEMO_ORG_ID)
    .single();

  if (!po?.pdf_storage_path) {
    return new NextResponse("Not found", { status: 404 });
  }

  const { data, error } = await admin.storage
    .from("po-pdfs")
    .download(po.pdf_storage_path);

  if (error || !data) {
    return new NextResponse("Not found", { status: 404 });
  }

  const buffer = Buffer.from(await data.arrayBuffer());
  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "application/pdf",
      "Cache-Control": "private, max-age=3600",
    },
  });
}
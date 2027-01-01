import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { ExtractedPo } from "@/lib/types";
import { approvePurchaseOrder } from "@/lib/demo-approve-order";

type Params = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Params) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as {
    approved: ExtractedPo;
    emailDraft: string;
    retryErp?: boolean;
  };

  const result = await approvePurchaseOrder({
    orderId: id,
    userId: user.id,
    approved: body.approved,
    emailDraft: body.emailDraft,
    retryErp: body.retryErp,
  });

  if (!result.ok) {
    const status =
      result.code === "not_found"
        ? 404
        : result.code === "not_ready" || result.code === "validation"
          ? 400
          : result.code === "erp_timeout"
            ? 503
            : 500;
    return NextResponse.json(
      {
        error: result.code === "erp_timeout" ? "erp_timeout" : result.message,
        message: result.message,
        validation: result.validation,
        held: result.held,
      },
      { status },
    );
  }

  return NextResponse.json({
    status: result.status,
    salesOrderId: result.salesOrderId,
    customerId: result.customerId,
  });
}
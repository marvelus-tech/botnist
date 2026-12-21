import { ReviewClient } from "@/components/ReviewClient";
import { createAdminClient } from "@/lib/supabase/admin";
import { fetchOrder } from "@/lib/data";
import { DEMO_ORG_ID } from "@/lib/types";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ id: string }> };

export default async function ReviewPage({ params }: Props) {
  const { id } = await params;
  const order = await fetchOrder(id);
  if (!order) notFound();

  const admin = createAdminClient();
  const [{ data: parts }, { data: customers }] = await Promise.all([
    admin.from("parts").select("part_number, list_price").eq("org_id", DEMO_ORG_ID),
    admin.from("customers").select("name").eq("org_id", DEMO_ORG_ID),
  ]);

  return (
    <ReviewClient
      order={order}
      parts={parts ?? []}
      customers={customers ?? []}
    />
  );
}
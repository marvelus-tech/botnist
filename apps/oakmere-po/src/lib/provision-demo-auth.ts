import { createAdminClient } from "@/lib/supabase/admin";
import { DEMO_ORG_ID } from "@/lib/types";
import type { SupabaseClient } from "@supabase/supabase-js";

const DEMO_BUCKETS = ["po-pdfs", "customer-folders"] as const;

export type ProvisionDemoResult = {
  userId: string;
  email: string;
  created: boolean;
  orgLinked: boolean;
  bucketsReady: string[];
};

async function ensureDemoStorageBuckets(admin: SupabaseClient) {
  const ready: string[] = [];
  for (const name of DEMO_BUCKETS) {
    const { error } = await admin.storage.createBucket(name, {
      public: false,
    });
    if (error) {
      const msg = error.message.toLowerCase();
      if (!msg.includes("already exists") && !msg.includes("duplicate")) {
        throw error;
      }
    }
    ready.push(name);
  }
  return ready;
}

/** Idempotent: confirmed Supabase user + org_members row for preview E2E. */
export async function provisionDemoAuthUser(): Promise<ProvisionDemoResult> {
  const email = process.env.DEMO_LOGIN_EMAIL?.trim();
  const password = process.env.DEMO_LOGIN_PASSWORD;
  if (!email || !password) {
    throw new Error("DEMO_LOGIN_EMAIL and DEMO_LOGIN_PASSWORD must be set");
  }

  const admin = createAdminClient();
  const bucketsReady = await ensureDemoStorageBuckets(admin);
  let userId: string | undefined;
  let created = false;

  const attempt = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  if (attempt.data.user) {
    userId = attempt.data.user.id;
    created = true;
  } else if (attempt.error) {
    const { data: list, error: listError } = await admin.auth.admin.listUsers({
      page: 1,
      perPage: 1000,
    });
    if (listError) throw listError;

    const existing = list.users.find(
      (u) => u.email?.toLowerCase() === email.toLowerCase(),
    );
    if (!existing) {
      throw new Error(
        attempt.error.message ?? "Could not create or find demo user",
      );
    }

    const { data: updated, error: updateError } =
      await admin.auth.admin.updateUserById(existing.id, {
        password,
        email_confirm: true,
      });
    if (updateError) throw updateError;
    userId = updated.user.id;
  }

  if (!userId) {
    throw new Error("Demo user provisioning failed");
  }

  const orgId = DEMO_ORG_ID;
  const { error: memberError } = await admin.from("org_members").upsert(
    { user_id: userId, org_id: orgId, role: "member" },
    { onConflict: "user_id,org_id" },
  );
  if (memberError) throw memberError;

  return { userId, email, created, orgLinked: true, bucketsReady };
}
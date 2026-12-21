#!/usr/bin/env node
/**
 * One-shot: ensure preview demo Supabase user (requires service role in env).
 * Usage: DEMO_LOGIN_EMAIL=... DEMO_LOGIN_PASSWORD=... node scripts/provision-demo-user.mjs
 * Or POST /api/internal/provision-demo on a preview deploy with Bearer DEMO_PROVISION_SECRET.
 */
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const email = process.env.DEMO_LOGIN_EMAIL?.trim();
const password = process.env.DEMO_LOGIN_PASSWORD;
const orgId =
  process.env.MOCKPROD_DEMO_ORG_ID ??
  "11111111-1111-4111-8111-111111111111";

if (!url || !serviceKey || !email || !password) {
  console.error(
    "Need NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, DEMO_LOGIN_EMAIL, DEMO_LOGIN_PASSWORD",
  );
  process.exit(1);
}

const admin = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

let userId;
const created = await admin.auth.admin.createUser({
  email,
  password,
  email_confirm: true,
});

if (created.data.user) {
  userId = created.data.user.id;
  console.log("created user", userId);
} else {
  const { data: list, error } = await admin.auth.admin.listUsers({
    page: 1,
    perPage: 1000,
  });
  if (error) throw error;
  const existing = list.users.find(
    (u) => u.email?.toLowerCase() === email.toLowerCase(),
  );
  if (!existing) throw new Error(created.error?.message ?? "no user");
  const { data: updated, error: updErr } = await admin.auth.admin.updateUserById(
    existing.id,
    { password, email_confirm: true },
  );
  if (updErr) throw updErr;
  userId = updated.user.id;
  console.log("updated user", userId);
}

const { error: memberErr } = await admin.from("org_members").upsert(
  { user_id: userId, org_id: orgId, role: "member" },
  { onConflict: "user_id,org_id" },
);
if (memberErr) throw memberErr;
console.log("org_members ok for org", orgId);
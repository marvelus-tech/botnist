/** Preview-only demo sign-in hints (values live in Vercel env, not git). */
export type DemoLoginHint = {
  email: string;
  password: string;
};

export function isPreviewDeployment(): boolean {
  return process.env.VERCEL_ENV === "preview";
}

export function getDemoLoginHint(): DemoLoginHint | null {
  if (!isPreviewDeployment()) return null;
  const email = process.env.DEMO_LOGIN_EMAIL?.trim();
  const password = process.env.DEMO_LOGIN_PASSWORD;
  if (!email || !password) return null;
  return { email, password };
}

export function canProvisionDemoUser(): boolean {
  return Boolean(
    process.env.DEMO_PROVISION_SECRET &&
      process.env.DEMO_LOGIN_EMAIL &&
      process.env.DEMO_LOGIN_PASSWORD &&
      process.env.SUPABASE_SERVICE_ROLE_KEY,
  );
}
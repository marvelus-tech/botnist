export type EnvChecklist = {
  supabasePublic: boolean;
  supabaseAdmin: boolean;
  anthropic: boolean;
  resend: boolean;
  demoEmail: boolean;
};

export function getEnvChecklist(): EnvChecklist {
  return {
    supabasePublic: Boolean(
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    ),
    supabaseAdmin: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
    anthropic: Boolean(process.env.ANTHROPIC_API_KEY),
    resend: Boolean(process.env.RESEND_API_KEY),
    demoEmail: Boolean(process.env.DEMO_EMAIL_TO),
  };
}

/** Auth UI can load (sign-in form). */
export function hasSupabasePublic(): boolean {
  const c = getEnvChecklist();
  return c.supabasePublic;
}

/** Upload / extract / approve and data pages. */
export function hasBackendConfig(): boolean {
  const c = getEnvChecklist();
  return c.supabasePublic && c.supabaseAdmin;
}

/** Full PO demo including AI read and email. */
export function hasFullDemoConfig(): boolean {
  const c = getEnvChecklist();
  return (
    hasBackendConfig() && c.anthropic && c.demoEmail
  );
}

export function missingEnvLabels(): string[] {
  const c = getEnvChecklist();
  const missing: string[] = [];
  if (!c.supabasePublic) {
    missing.push("NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY");
  }
  if (!c.supabaseAdmin) missing.push("SUPABASE_SERVICE_ROLE_KEY");
  if (!c.anthropic) missing.push("ANTHROPIC_API_KEY");
  if (!c.resend) missing.push("RESEND_API_KEY (optional until approve email step)");
  if (!c.demoEmail) missing.push("DEMO_EMAIL_TO");
  if (!process.env.RESEND_FROM_EMAIL) {
    missing.push("RESEND_FROM_EMAIL (optional with Resend default)");
  }
  return missing;
}
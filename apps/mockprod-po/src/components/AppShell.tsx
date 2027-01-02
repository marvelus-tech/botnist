import { createClient } from "@/lib/supabase/server";
import { AppShellLayout } from "@/components/shell/AppShellLayout";
import { DemoOptionsProvider } from "@/components/shell/demo-options-registry";
import { demoOperatorDisplayEmail } from "@/lib/demo-display-user";
import { hasSupabasePublic } from "@/lib/env";

export async function AppShell({ children }: { children: React.ReactNode }) {
  let userEmail: string | null = null;
  if (hasSupabasePublic()) {
    const supabase = await createClient();
    const result = await supabase.auth.getUser();
    const user = result.data.user;
    if (user) userEmail = demoOperatorDisplayEmail(user.email);
  }

  return (
    <DemoOptionsProvider>
      <AppShellLayout userEmail={userEmail}>{children}</AppShellLayout>
    </DemoOptionsProvider>
  );
}
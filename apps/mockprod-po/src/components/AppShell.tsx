import { createClient } from "@/lib/supabase/server";
import { AppSidebar } from "@/components/shell/AppSidebar";
import { DemoToolbarSlot } from "@/components/DemoToolbarSlot";
import { SetupBanner } from "@/components/SetupBanner";
import { demoOperatorDisplayEmail } from "@/lib/demo-display-user";
import { hasSupabasePublic } from "@/lib/env";
import { HeaderUserMenu } from "@/components/HeaderUserMenu";

export async function AppShell({ children }: { children: React.ReactNode }) {
  let user: { email?: string } | null = null;
  if (hasSupabasePublic()) {
    const supabase = await createClient();
    const result = await supabase.auth.getUser();
    user = result.data.user;
  }

  return (
    <div className="app-shell flex min-h-screen min-w-0 bg-[var(--color-app-bg)]">
      <AppSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="ui-topbar hidden h-14 shrink-0 items-center justify-end gap-3 border-b border-[var(--color-border)] bg-[var(--color-surface)] px-6 lg:flex">
          <DemoToolbarSlot />
          {user ? <HeaderUserMenu email={demoOperatorDisplayEmail(user.email)} /> : null}
        </header>
        <div className="ui-topbar flex h-12 shrink-0 items-center justify-end gap-2 border-b border-[var(--color-border)] bg-[var(--color-surface)] px-4 lg:hidden">
          <DemoToolbarSlot />
          {user ? <HeaderUserMenu email={demoOperatorDisplayEmail(user.email)} /> : null}
        </div>
        <main className="ui-main flex-1 overflow-x-hidden">
          <div className="mb-5">
            <SetupBanner compact />
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
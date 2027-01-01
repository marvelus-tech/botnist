import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { NavLinks } from "@/components/NavLinks";
import { DemoToolbar } from "@/components/DemoToolbar";
import { SetupBanner } from "@/components/SetupBanner";
import { demoOperatorDisplayEmail } from "@/lib/demo-display-user";
import { hasSupabasePublic } from "@/lib/env";

export async function AppShell({ children }: { children: React.ReactNode }) {
  let user: { email?: string } | null = null;
  if (hasSupabasePublic()) {
    const supabase = await createClient();
    const result = await supabase.auth.getUser();
    user = result.data.user;
  }

  return (
    <>
      <header className="border-b border-[var(--color-line)] bg-[var(--color-paper)]">
        <div
          className="mx-auto flex max-w-[var(--max-content)] flex-wrap items-center justify-between gap-4 px-[var(--space-page)] py-4"
          style={{ maxWidth: "var(--max-content)" }}
        >
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/"
              className="font-mono-ui text-sm tracking-[0.1em] text-[var(--color-ink)]"
            >
              BOTNIST
            </Link>
            <span className="rounded-full border border-[var(--color-line)] bg-white px-3 py-1 font-mono-ui text-xs text-[var(--color-muted)]">
              Demo data — MockProd (fictional)
            </span>
          </div>
          <div className="flex flex-1 flex-wrap items-center justify-center gap-4">
            <NavLinks />
          </div>
          <DemoToolbar />
          {user ? (
            <div className="flex items-center gap-3 text-sm text-[var(--color-muted)]">
              <span className="font-mono-ui text-xs">
                {demoOperatorDisplayEmail(user.email)}
              </span>
              <form action="/auth/signout" method="post">
                <button type="submit" className="hover:text-[var(--color-ink)]">
                  Sign out
                </button>
              </form>
            </div>
          ) : null}
        </div>
      </header>
      <main
        className="mx-auto w-full max-w-[var(--max-content)] flex-1 px-[var(--space-page)] py-8"
        style={{ maxWidth: "var(--max-content)" }}
      >
        <div className="mb-6">
          <SetupBanner compact />
        </div>
        {children}
      </main>
    </>
  );
}
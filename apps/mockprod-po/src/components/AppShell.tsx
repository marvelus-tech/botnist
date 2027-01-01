import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { NavLinks } from "@/components/NavLinks";
import { DemoToolbarSlot } from "@/components/DemoToolbarSlot";
import { SetupBanner } from "@/components/SetupBanner";
import { demoOperatorDisplayEmail } from "@/lib/demo-display-user";
import { hasSupabasePublic } from "@/lib/env";
import { OperatorAvatar } from "@/components/customer-pos/OperatorAvatar";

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
          className="mx-auto flex max-w-[var(--max-content)] flex-nowrap items-center gap-2 overflow-x-hidden px-[var(--space-page)] py-2.5 min-[1100px]:gap-3"
          style={{ maxWidth: "var(--max-content)" }}
        >
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/"
              className="font-mono-ui text-sm tracking-[0.1em] text-[var(--color-ink)]"
            >
              BOTNIST
            </Link>
            <span className="hidden rounded-full border border-[var(--color-line)] bg-white px-2 py-0.5 font-mono-ui text-[10px] text-[var(--color-muted)] sm:inline">
              MockProd demo
            </span>
          </div>
          <NavLinks />
          <div className="min-w-2 flex-1" aria-hidden />
          <DemoToolbarSlot />
          {user ? (
            <div
              className="flex shrink-0 items-center gap-2 text-sm text-[var(--color-muted)]"
              data-testid="header-user"
            >
              <OperatorAvatar
                label={demoOperatorDisplayEmail(user.email).slice(0, 1).toUpperCase()}
              />
              <span className="hidden max-w-[10rem] truncate font-mono-ui text-xs xl:inline">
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
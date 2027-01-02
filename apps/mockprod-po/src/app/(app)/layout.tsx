import { AppShell } from "@/components/AppShell";
import { hasBackendConfig } from "@/lib/env";

export const dynamic = "force-dynamic";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <AppShell>
        {hasBackendConfig() ? (
          children
        ) : (
          <div className="rounded-2xl border border-[var(--color-line)] bg-white p-6 text-[var(--color-muted)]">
            <p className="font-display text-xl text-[var(--color-ink)]">
              Demo shell only
            </p>
            <p className="mt-2 text-sm">
              Connect Supabase in Vercel Preview to use the pipeline, queue, and
              ERP pages. Sign-in also requires{" "}
              <code className="font-mono-ui text-xs">NEXT_PUBLIC_SUPABASE_*</code>.
            </p>
          </div>
        )}
      </AppShell>
    </div>
  );
}
import { SetupBannerView } from "@/components/SetupBannerView";
import { hasSupabasePublic } from "@/lib/env";

/** Client-safe banner: only checks public Supabase env (server secrets are invisible here). */
export function SetupBanner({ compact = false }: { compact?: boolean }) {
  if (hasSupabasePublic()) return null;

  return (
    <SetupBannerView
      compact={compact}
      title="Vercel Preview setup required"
      missing={[
        "NEXT_PUBLIC_SUPABASE_URL",
        "NEXT_PUBLIC_SUPABASE_ANON_KEY",
      ]}
    />
  );
}
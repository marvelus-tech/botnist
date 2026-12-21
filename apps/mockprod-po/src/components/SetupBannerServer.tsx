import { SetupBannerView } from "@/components/SetupBannerView";
import { hasBackendConfig, hasFullDemoConfig, missingEnvLabels } from "@/lib/env";

/** Runs on the server so secret env vars are evaluated correctly. */
export function SetupBannerServer({ compact = false }: { compact?: boolean }) {
  const fullReady = hasFullDemoConfig();
  if (fullReady) return null;

  return (
    <SetupBannerView
      compact={compact}
      title={
        hasBackendConfig()
          ? "Preview shell is connected — add keys for the full PO flow"
          : "Vercel Preview setup required"
      }
      missing={missingEnvLabels()}
    />
  );
}
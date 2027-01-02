import { LoginForm } from "@/app/login/LoginForm";
import { SetupBannerServer } from "@/components/SetupBannerServer";
import { getDemoLoginHint, isPreviewDeployment } from "@/lib/demo-login";

export default function LoginPage() {
  const previewDemoAvailable =
    isPreviewDeployment() && Boolean(getDemoLoginHint());
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--color-paper)] px-6">
      <span className="mb-4 w-full max-w-md">
        <SetupBannerServer />
      </span>
      <LoginForm previewDemoAvailable={previewDemoAvailable} />
    </div>
  );
}
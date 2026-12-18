import { LoginForm } from "@/app/login/LoginForm";
import { SetupBannerServer } from "@/components/SetupBannerServer";
import { getDemoLoginHint } from "@/lib/demo-login";

export default function LoginPage() {
  const demo = getDemoLoginHint();
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6">
      <span className="mb-4 w-full max-w-md">
        <SetupBannerServer />
      </span>
      <LoginForm
        defaultEmail={demo?.email}
        defaultPassword={demo?.password}
        showPreviewHint={Boolean(demo)}
      />
    </div>
  );
}
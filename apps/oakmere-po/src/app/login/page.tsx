import { LoginForm } from "@/app/login/LoginForm";
import { SetupBannerServer } from "@/components/SetupBannerServer";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6">
      <span className="mb-4 w-full max-w-md">
        <SetupBannerServer />
      </span>
      <LoginForm />
    </div>
  );
}
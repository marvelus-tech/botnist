"use client";

import { LoginDemoHint } from "@/components/LoginDemoHint";
import { createClient } from "@/lib/supabase/client";
import { hasSupabasePublic } from "@/lib/env";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function LoginForm({
  defaultEmail = "",
  defaultPassword = "",
  showPreviewHint = false,
}: {
  defaultEmail?: string;
  defaultPassword?: string;
  showPreviewHint?: boolean;
}) {
  const router = useRouter();
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState(defaultPassword);
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!hasSupabasePublic()) {
      setMessage("Configure Supabase env vars in Vercel Preview first.");
      return;
    }
    setBusy(true);
    setMessage(null);
    const supabase = createClient();
    if (mode === "signup") {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      setMessage(error?.message ?? "Check your email to confirm sign-up.");
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) setMessage(error.message);
      else router.push("/");
    }
    setBusy(false);
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-[var(--color-line)] bg-white p-8">
      <p className="font-mono-ui text-sm tracking-[0.1em]">BOTNIST</p>
      <h1 className="font-display mt-2 text-3xl">MockProd PO demo</h1>
      <p className="mt-2 text-sm text-[var(--color-muted)]">
        {showPreviewHint
          ? "Preview demo — credentials prefilled below."
          : "Sign in with your Supabase demo user."}
      </p>
      {showPreviewHint && defaultEmail && defaultPassword ? (
        <LoginDemoHint email={defaultEmail} password={defaultPassword} />
      ) : null}
      <form onSubmit={(e) => void submit(e)} className="mt-6 space-y-4">
        <input
          type="email"
          required
          placeholder="you@company.com"
          className="w-full rounded-lg border border-[var(--color-ink)] px-3 py-2"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          type="password"
          required
          placeholder="Password"
          className="w-full rounded-lg border border-[var(--color-ink)] px-3 py-2"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-lg bg-[var(--color-success)] py-2 text-[#f6f4ef]"
        >
          {mode === "signin" ? "Sign in" : "Create account"}
        </button>
      </form>
      <button
        type="button"
        className="mt-4 text-sm text-[var(--color-muted)] underline"
        onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
      >
        {mode === "signin" ? "Need an account?" : "Already have an account?"}
      </button>
      {message ? (
        <p className="mt-3 text-sm text-[var(--color-muted)]">{message}</p>
      ) : null}
    </div>
  );
}
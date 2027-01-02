"use client";

import { FICTIONAL_DEMO_OPERATOR_EMAIL } from "@/lib/fictional-demo-account";
import { createClient } from "@/lib/supabase/client";
import { hasSupabasePublic } from "@/lib/env";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BrandLockup } from "@/components/brand/BrandLockup";

export function LoginForm({
  previewDemoAvailable = false,
}: {
  previewDemoAvailable?: boolean;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showManual, setShowManual] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function enterDemo() {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/demo/sign-in", { method: "POST" });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error ?? "Demo sign-in failed");
      router.push("/");
      router.refresh();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Demo sign-in failed");
    } finally {
      setBusy(false);
    }
  }

  async function submitManual(e: React.FormEvent) {
    e.preventDefault();
    if (!hasSupabasePublic()) {
      setMessage("Configure Supabase env vars in Vercel Preview first.");
      return;
    }
    setBusy(true);
    setMessage(null);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setMessage(error.message);
    else router.push("/");
    setBusy(false);
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-[var(--color-line)] bg-white p-8">
      <BrandLockup size="header" />
      <h1 className="font-display mt-2 text-3xl">MockProd PO demo</h1>
      <p className="mt-2 text-sm text-[var(--color-muted)]">
        {previewDemoAvailable
          ? "One-click demo access for preview. No password is shown or stored in the browser."
          : "Sign in with your Supabase demo user."}
      </p>
      {previewDemoAvailable ? (
        <div className="mt-4 space-y-3">
          <p className="rounded-lg border border-dashed border-[var(--color-line)] bg-[rgba(37,87,49,0.06)] px-3 py-2 text-sm text-[var(--color-muted)]">
            Demo operator{" "}
            <span className="font-mono-ui text-[var(--color-ink)]">
              {FICTIONAL_DEMO_OPERATOR_EMAIL}
            </span>{" "}
            (fictional — for screenshots and walkthroughs only)
          </p>
          <button
            type="button"
            disabled={busy}
            onClick={() => void enterDemo()}
            className="demo-cta w-full rounded-lg py-3 font-medium disabled:opacity-50"
          >
            {busy ? "Opening demo…" : "Enter demo"}
          </button>
          <button
            type="button"
            className="w-full text-xs text-[var(--color-muted)] underline"
            onClick={() => setShowManual((s) => !s)}
          >
            {showManual ? "Hide manual sign-in" : "Manual sign-in (operators)"}
          </button>
        </div>
      ) : null}
      {(showManual || !previewDemoAvailable) ? (
        <form onSubmit={(e) => void submitManual(e)} className="mt-6 space-y-4">
          <input
            type="email"
            required
            placeholder="you@company.com"
            className="w-full rounded-lg border border-[var(--color-ink)] px-3 py-2"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
          <input
            type="password"
            required
            placeholder="Password"
            className="w-full rounded-lg border border-[var(--color-ink)] px-3 py-2"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-lg bg-[var(--color-success)] py-2 text-[#f6f4ef]"
          >
            Sign in
          </button>
        </form>
      ) : null}
      {message ? (
        <p className="mt-3 text-sm text-[var(--color-muted)]">{message}</p>
      ) : null}
    </div>
  );
}
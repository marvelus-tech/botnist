"use client";

import { useRef, useState, useEffect } from "react";
import { OperatorAvatar } from "@/components/customer-pos/OperatorAvatar";

export function HeaderUserMenu({ email }: { email: string }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  return (
    <div
      ref={rootRef}
      className="relative flex shrink-0 items-center gap-2 text-sm text-[var(--color-muted)]"
      data-testid="header-user"
    >
      <button
        type="button"
        className="rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-success)]"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        data-testid="header-avatar-toggle"
        title={email}
      >
        <OperatorAvatar label={email.slice(0, 1).toUpperCase()} />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-1 min-w-[12rem] rounded-lg border border-[var(--color-line)] bg-white py-1 shadow-lg"
          data-testid="header-user-menu"
        >
          <p className="border-b border-[var(--color-line)] px-3 py-2 font-mono-ui text-xs text-[var(--color-ink)]">
            {email}
          </p>
        </div>
      )}
      <form action="/auth/signout" method="post">
        <button type="submit" className="whitespace-nowrap text-xs hover:text-[var(--color-ink)]">
          Sign out
        </button>
      </form>
    </div>
  );
}
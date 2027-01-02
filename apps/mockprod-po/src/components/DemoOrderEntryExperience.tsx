"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DemoInboxRail } from "@/components/DemoInboxRail";
import { DemoOrderEntryLauncher } from "@/components/DemoOrderEntryLauncher";
import { PRESENTER_KEY } from "@/lib/demo-inbox";

export function DemoOrderEntryExperience() {
  const [presenter, setPresenter] = useState(false);

  useEffect(() => {
    const sync = () =>
      setPresenter(sessionStorage.getItem(PRESENTER_KEY) === "1");
    sync();
    window.addEventListener("mockprod-presenter", sync);
    return () => window.removeEventListener("mockprod-presenter", sync);
  }, []);

  return (
    <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
      <div className="min-w-0 flex-1 space-y-6">
        <header>
          <Link
            href="/demos"
            className="font-mono-ui text-xs text-[var(--color-muted)] underline"
          >
            All demos
          </Link>
          <h1 className="font-display mt-2 text-4xl">Purchase order inbox</h1>
          <p className="mt-2 max-w-xl text-[var(--color-muted)]">
            New POs land in the inbox on the right. Process one to open review with the source
            document on the left and the sales order form on the right. Nothing files until you
            approve.
          </p>
        </header>
        {presenter ? (
          <div className="demo-focus-panel rounded-2xl p-5">
            <h2 className="font-mono-ui text-xs uppercase tracking-wide text-[var(--color-muted)]">
              Presenter mode — error scenarios
            </h2>
            <div className="mt-4">
              <DemoOrderEntryLauncher />
            </div>
          </div>
        ) : null}
      </div>
      <DemoInboxRail />
    </div>
  );
}
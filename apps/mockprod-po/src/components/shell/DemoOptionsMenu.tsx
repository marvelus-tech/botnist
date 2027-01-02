"use client";

import { useEffect, useRef, useState } from "react";
import { useDemoOptionsRegistration } from "@/components/shell/demo-options-registry";

export function DemoOptionsMenu() {
  const reg = useDemoOptionsRegistration();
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

  if (!reg) return null;

  return (
    <div className="relative shrink-0" ref={rootRef}>
      <button
        type="button"
        className="ui-btn-ghost whitespace-nowrap"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        data-testid="platform-demo-menu"
      >
        Demo options
      </button>
      {open ? (
        <div className="ui-demo-menu-panel" data-testid="platform-demo-menu-panel">
          <button
            type="button"
            onClick={() => {
              reg.onTogglePresenter();
              setOpen(false);
            }}
            data-testid={reg.presenterTestId ?? "platform-presenter-toggle"}
          >
            {reg.presenterOpen ? "Hide scenarios" : "Presentation scenarios"}
          </button>
          {reg.scenarios?.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                s.onSelect();
                setOpen(false);
              }}
              data-testid={`demo-scenario-${s.id}`}
            >
              {s.label}
            </button>
          ))}
          {reg.onReset ? (
            <button
              type="button"
              disabled={reg.resetDisabled}
              onClick={() => {
                void reg.onReset?.();
                setOpen(false);
              }}
              data-testid={reg.resetTestId ?? "platform-reset-demo"}
            >
              Reset demo
            </button>
          ) : null}
        </div>
      ) : null}
      {reg.presenterOpen && reg.scenarios && reg.scenarios.length > 0 ? null : null}
    </div>
  );
}
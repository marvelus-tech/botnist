"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

export type ViewingAsPersona = {
  id: string;
  label: string;
  firstName: string;
  title: string;
};

function initials(first: string, title: string) {
  const a = first.trim().charAt(0).toUpperCase();
  const b = title.trim().charAt(0).toUpperCase();
  return `${a}${b}`;
}

export function ViewingAsMenu({
  personas,
  value,
  onChange,
}: {
  personas: ViewingAsPersona[];
  value: string;
  onChange: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const active = personas.find((p) => p.id === value) ?? personas[0]!;

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  return (
    <div className="relative w-full" ref={rootRef} data-testid="platform-role-switcher">
      <button
        type="button"
        className="ui-viewing-as-trigger"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="listbox"
        data-testid="platform-role-trigger"
      >
        <span className="ui-viewing-as-initials" aria-hidden>
          {initials(active.firstName, active.title)}
        </span>
        <span className="min-w-0 flex-1 text-left">
          <span className="block truncate text-sm font-medium text-[var(--color-ink)]">{active.firstName}</span>
          <span className="block truncate text-xs text-[var(--color-muted-soft)]">{active.title}</span>
        </span>
        <ChevronDown className="h-4 w-4 shrink-0 text-[var(--color-muted-soft)]" strokeWidth={1.75} />
      </button>
      {open ? (
        <ul className="ui-viewing-as-menu" role="listbox" data-testid="platform-role-menu">
          {personas.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                role="option"
                aria-selected={p.id === value}
                className={p.id === value ? "ui-viewing-as-option is-active" : "ui-viewing-as-option"}
                onClick={() => {
                  onChange(p.id);
                  setOpen(false);
                }}
                data-testid={`role-${p.id}`}
              >
                <span className="ui-viewing-as-initials">{initials(p.firstName, p.title)}</span>
                <span className="min-w-0 flex-1 text-left">
                  <span className="block truncate text-sm font-medium">{p.label.split(" · ")[0]}</span>
                  <span className="block truncate text-xs text-[var(--color-muted-soft)]">{p.title}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
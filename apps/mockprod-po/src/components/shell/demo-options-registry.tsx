"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type DemoScenarioOption = { id: string; label: string; onSelect: () => void };

export type DemoOptionsRegistration = {
  presenterOpen: boolean;
  onTogglePresenter: () => void;
  onReset?: () => void;
  resetDisabled?: boolean;
  scenarios?: DemoScenarioOption[];
  presenterTestId?: string;
  resetTestId?: string;
};

const DemoOptionsContext = createContext<{
  registration: DemoOptionsRegistration | null;
  setRegistration: (r: DemoOptionsRegistration | null) => void;
} | null>(null);

export function DemoOptionsProvider({ children }: { children: ReactNode }) {
  const [registration, setRegistration] = useState<DemoOptionsRegistration | null>(null);
  const value = useMemo(() => ({ registration, setRegistration }), [registration]);
  return <DemoOptionsContext.Provider value={value}>{children}</DemoOptionsContext.Provider>;
}

export function useRegisterDemoOptions(reg: DemoOptionsRegistration | null) {
  const ctx = useContext(DemoOptionsContext);
  if (!ctx) return;
  const { setRegistration } = ctx;
  useEffect(() => {
    if (!reg) {
      setRegistration(null);
      return;
    }
    setRegistration(reg);
    return () => setRegistration(null);
  }, [
    setRegistration,
    reg?.presenterOpen,
    reg?.resetDisabled,
    reg?.onTogglePresenter,
    reg?.onReset,
    reg?.presenterTestId,
    reg?.resetTestId,
    reg?.scenarios?.length,
  ]);
}

export function useDemoOptionsRegistration() {
  return useContext(DemoOptionsContext)?.registration ?? null;
}
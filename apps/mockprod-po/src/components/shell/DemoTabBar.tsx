"use client";

import type { ReactNode } from "react";

export function DemoTabBar({
  children,
  testId,
}: {
  children: ReactNode;
  testId?: string;
}) {
  return (
    <div className="ui-tab-bar" data-testid={testId}>
      {children}
    </div>
  );
}

export function DemoTab({
  active,
  onClick,
  children,
  testId,
  title,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
  testId?: string;
  title?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="ui-tab"
      data-active={active ? "true" : "false"}
      aria-selected={active}
      data-testid={testId}
      title={title}
    >
      {children}
    </button>
  );
}
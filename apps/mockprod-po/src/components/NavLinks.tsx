"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const primaryNav = [
  { href: "/", label: "Pipeline" },
  { href: "/vendor-follow-ups", label: "Vendor follow-ups" },
  { href: "/shipping-quotes", label: "Shipping quotes" },
  { href: "/qc-photos", label: "QC photos" },
  { href: "/invoice-match", label: "Invoice checks" },
] as const;

const queueNav = { href: "/queue", label: "Queue" } as const;

const moreNav = [
  { href: "/workspace", label: "Start page" },
  { href: "/outbox", label: "Outbox" },
  { href: "/erp", label: "ERP" },
  { href: "/crm", label: "CRM" },
  { href: "/folders", label: "Customer folders" },
  { href: "/order-log", label: "Order log" },
  { href: "/activity", label: "Activity log" },
] as const;

const WIDE_NAV_MQ = "(min-width: 1200px)";
const COMPACT_NAV_MQ = "(max-width: 767px)";

function NavItem({
  href,
  label,
  active,
}: {
  href: string;
  label: string;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      data-nav-label={label}
      className={`inline-flex shrink-0 items-center whitespace-nowrap ${
        active
          ? "border-b-2 border-[var(--color-success)] pb-0.5 text-[var(--color-ink)]"
          : "text-[var(--color-muted)] hover:text-[var(--color-ink)]"
      }`}
    >
      {label}
    </Link>
  );
}

function MoreMenuLink({
  href,
  label,
  active,
  onPick,
}: {
  href: string;
  label: string;
  active: boolean;
  onPick: () => void;
}) {
  return (
    <Link
      href={href}
      className={`block whitespace-nowrap px-3 py-2 hover:bg-[var(--color-surface-soft)] ${
        active ? "font-medium text-[var(--color-ink)]" : ""
      }`}
      onClick={onPick}
      data-nav-label={label}
    >
      {label}
    </Link>
  );
}

export function NavLinks() {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const [wideNav, setWideNav] = useState(false);
  const [compactNav, setCompactNav] = useState(true);

  useEffect(() => {
    const wideMq = window.matchMedia(WIDE_NAV_MQ);
    const compactMq = window.matchMedia(COMPACT_NAV_MQ);
    const apply = () => {
      setWideNav(wideMq.matches);
      setCompactNav(compactMq.matches);
    };
    apply();
    wideMq.addEventListener("change", apply);
    compactMq.addEventListener("change", apply);
    return () => {
      wideMq.removeEventListener("change", apply);
      compactMq.removeEventListener("change", apply);
    };
  }, []);

  const isActive = (href: string) =>
    pathname === href || (href !== "/" && pathname.startsWith(href));

  const closeMore = () => setMoreOpen(false);

  return (
    <div
      className="flex min-w-0 flex-1 items-center justify-end gap-1.5 min-[1024px]:gap-2 max-md:flex-none"
      data-testid="app-nav"
    >
      {!compactNav ? (
        <div
          className="flex min-w-0 flex-1 flex-nowrap items-center gap-2 overflow-hidden text-xs min-[1024px]:gap-2.5"
          data-testid="app-nav-primary"
        >
          {primaryNav.map((item) => (
            <NavItem key={item.href} href={item.href} label={item.label} active={isActive(item.href)} />
          ))}
          {wideNav ? (
            <NavItem
              href={queueNav.href}
              label={queueNav.label}
              active={isActive(queueNav.href)}
            />
          ) : null}
        </div>
      ) : (
        <div className="hidden" data-testid="app-nav-primary" aria-hidden />
      )}
      <div className="relative shrink-0" data-testid="nav-more-wrap">
        <button
          type="button"
          className="whitespace-nowrap rounded-md border border-[var(--color-line)] px-2 py-0.5 text-xs text-[var(--color-muted)] hover:text-[var(--color-ink)]"
          onClick={() => setMoreOpen((o) => !o)}
          aria-expanded={moreOpen}
          data-testid="nav-more-toggle"
        >
          More
        </button>
        {moreOpen && (
          <div className="absolute right-0 top-full z-40 mt-1 max-h-[min(70vh,28rem)] w-52 overflow-y-auto rounded-lg border border-[var(--color-line)] bg-white py-1 shadow-lg">
            {compactNav
              ? primaryNav.map((item) => (
                  <MoreMenuLink
                    key={item.href}
                    href={item.href}
                    label={item.label}
                    active={isActive(item.href)}
                    onPick={closeMore}
                  />
                ))
              : null}
            {!wideNav ? (
              <MoreMenuLink
                href={queueNav.href}
                label={queueNav.label}
                active={isActive(queueNav.href)}
                onPick={closeMore}
              />
            ) : null}
            {moreNav.map((item) => (
              <MoreMenuLink
                key={item.href}
                href={item.href}
                label={item.label}
                active={isActive(item.href)}
                onPick={closeMore}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
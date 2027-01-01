"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const primaryNav = [
  { href: "/", label: "Pipeline" },
  { href: "/vendor-follow-ups", label: "Vendor follow-ups" },
  { href: "/shipping-quotes", label: "Shipping quotes" },
  { href: "/qc-photos", label: "QC photos" },
] as const;

const queueNav = { href: "/queue", label: "Queue" } as const;

const moreNav = [
  { href: "/outbox", label: "Outbox" },
  { href: "/erp", label: "ERP" },
  { href: "/crm", label: "CRM" },
  { href: "/folders", label: "Customer folders" },
  { href: "/order-log", label: "Order log" },
  { href: "/activity", label: "Activity log" },
] as const;

const WIDE_NAV_MQ = "(min-width: 1200px)";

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

export function NavLinks() {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const [wideNav, setWideNav] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(WIDE_NAV_MQ);
    const apply = () => setWideNav(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  const isActive = (href: string) =>
    pathname === href || (href !== "/" && pathname.startsWith(href));

  return (
    <div
      className="flex min-w-0 flex-1 items-center gap-1.5 min-[1024px]:gap-2"
      data-testid="app-nav"
    >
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
          <div className="absolute right-0 top-full z-40 mt-1 w-48 rounded-lg border border-[var(--color-line)] bg-white py-1 shadow-lg">
            {!wideNav ? (
              <Link
                href={queueNav.href}
                className={`block px-3 py-2 hover:bg-[var(--color-surface-soft)] ${
                  isActive(queueNav.href) ? "font-medium text-[var(--color-ink)]" : ""
                }`}
                onClick={() => setMoreOpen(false)}
                data-nav-label="Queue"
              >
                {queueNav.label}
              </Link>
            ) : null}
            {moreNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`block whitespace-nowrap px-3 py-2 hover:bg-[var(--color-surface-soft)] ${
                  isActive(item.href) ? "font-medium text-[var(--color-ink)]" : ""
                }`}
                onClick={() => setMoreOpen(false)}
                data-nav-label={item.label}
              >
                {item.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const primaryNav = [
  { href: "/", label: "Pipeline" },
  { href: "/vendor-follow-ups", label: "Vendor follow-ups" },
  { href: "/shipping-quotes", label: "Shipping quotes" },
  { href: "/qc-photos", label: "QC photos" },
  { href: "/queue", label: "Queue" },
] as const;

const moreNav = [
  { href: "/outbox", label: "Outbox" },
  { href: "/erp", label: "ERP" },
  { href: "/crm", label: "CRM" },
  { href: "/folders", label: "Customer folders" },
  { href: "/order-log", label: "Order log" },
  { href: "/activity", label: "Activity log" },
] as const;

function NavItem({ href, label, active }: { href: string; label: string; active: boolean }) {
  return (
    <Link
      href={href}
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

  const isActive = (href: string) =>
    pathname === href || (href !== "/" && pathname.startsWith(href));

  return (
    <nav
      className="flex min-w-0 flex-1 flex-nowrap items-center gap-2 overflow-hidden text-xs min-[1024px]:gap-2.5"
      data-testid="app-nav"
    >
      {primaryNav.map((item) => (
        <NavItem key={item.href} href={item.href} label={item.label} active={isActive(item.href)} />
      ))}
      <div className="relative shrink-0">
        <button
          type="button"
          className="whitespace-nowrap rounded-md border border-[var(--color-line)] px-2 py-0.5 text-[var(--color-muted)] hover:text-[var(--color-ink)]"
          onClick={() => setMoreOpen((o) => !o)}
          aria-expanded={moreOpen}
          data-testid="nav-more-toggle"
        >
          More
        </button>
        {moreOpen && (
          <div className="absolute left-0 top-full z-40 mt-1 w-48 rounded-lg border border-[var(--color-line)] bg-white py-1 shadow-lg">
            {moreNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`block whitespace-nowrap px-3 py-2 hover:bg-[var(--color-surface-soft)] ${
                  isActive(item.href) ? "font-medium text-[var(--color-ink)]" : ""
                }`}
                onClick={() => setMoreOpen(false)}
              >
                {item.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}
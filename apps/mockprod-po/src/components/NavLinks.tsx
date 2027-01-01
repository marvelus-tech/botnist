"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const nav = [
  { href: "/", label: "Pipeline" },
  { href: "/queue", label: "Queue" },
  { href: "/erp", label: "ERP" },
  { href: "/crm", label: "CRM" },
  { href: "/folders", label: "Customer folders" },
  { href: "/order-log", label: "Order log" },
  { href: "/outbox", label: "Outbox" },
  { href: "/activity", label: "Activity log" },
  { href: "/demos", label: "Demos" },
];

export function NavLinks() {
  const pathname = usePathname();
  return (
    <nav className="flex shrink-0 flex-nowrap items-center gap-2.5 text-xs whitespace-nowrap">
      {nav.map((item) => {
        const active =
          pathname === item.href ||
          (item.href !== "/" && pathname.startsWith(item.href));
        return (
          <Link
            key={item.href}
            href={item.href}
            className={
              active
                ? "border-b-2 border-[var(--color-success)] pb-0.5 text-[var(--color-ink)]"
                : "text-[var(--color-muted)] hover:text-[var(--color-ink)]"
            }
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
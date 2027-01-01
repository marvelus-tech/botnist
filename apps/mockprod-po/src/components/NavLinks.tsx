"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const nav = [
  { href: "/", label: "Pipeline", icon: PipelineIcon },
  { href: "/vendor-follow-ups", label: "Vendor follow-ups", icon: TruckIcon },
  { href: "/shipping-quotes", label: "Shipping quotes", icon: ShipIcon },
  { href: "/qc-photos", label: "QC photos", icon: CameraIcon },
  { href: "/queue", label: "Queue", icon: QueueIcon },
  { href: "/erp", label: "ERP", icon: BoxIcon },
  { href: "/crm", label: "CRM", icon: UsersIcon },
  { href: "/folders", label: "Customer folders", icon: FolderIcon },
  { href: "/order-log", label: "Order log", icon: SheetIcon },
  { href: "/outbox", label: "Outbox", icon: MailIcon },
  { href: "/activity", label: "Activity log", icon: PulseIcon },
];

export function NavLinks() {
  const pathname = usePathname();
  return (
    <nav className="flex shrink-0 flex-nowrap items-center gap-3 text-xs whitespace-nowrap">
      {nav.map((item) => {
        const active =
          pathname === item.href ||
          (item.href !== "/" && pathname.startsWith(item.href));
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`inline-flex items-center gap-1 ${
              active
                ? "border-b-2 border-[var(--color-success)] pb-0.5 text-[var(--color-ink)]"
                : "text-[var(--color-muted)] hover:text-[var(--color-ink)]"
            }`}
          >
            <Icon className="h-3.5 w-3.5 opacity-70" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function CameraIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="currentColor" aria-hidden>
      <path d="M3 4.5h2l1-1h4l1 1h2A1.5 1.5 0 0 1 14.5 6v6a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 2 12V6A1.5 1.5 0 0 1 3.5 4.5H3zm5 1.5a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" />
    </svg>
  );
}
function ShipIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="currentColor" aria-hidden>
      <path d="M2 12h1.5a1.5 1.5 0 1 0 0-3H2v3zm5.5-6H12l2 2v2H7.5V6zM6 12a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm6 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM1 5h4v7H1V5z" />
    </svg>
  );
}
function TruckIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="currentColor" aria-hidden>
      <path d="M1 3h10v7H1V3zm10 2h2l2 2v3h-4V5zM2 12a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm9 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z" />
    </svg>
  );
}
function PipelineIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="currentColor" aria-hidden>
      <path d="M2 3h12v2H2V3zm0 4h8v2H2V7zm0 4h10v2H2v-2z" />
    </svg>
  );
}
function QueueIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="currentColor" aria-hidden>
      <path d="M4 2h10v2H4V2zm0 4h10v2H4V6zm0 4h10v2H4v-2zm-6 0h2v2H2v-2zm0-4h2v2H2V6zm0-4h2v2H2V2z" />
    </svg>
  );
}
function BoxIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="currentColor" aria-hidden>
      <path d="M8 1 2 4v8l6 3 6-3V4L8 1zm0 2.2 3.5 1.75v5.1L8 11.8l-3.5-1.75v-5.1L8 3.2z" />
    </svg>
  );
}
function UsersIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="currentColor" aria-hidden>
      <path d="M6 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zm4 .5c1.1 0 2-.7 2-1.5S11.1 5.5 10 5.5 8 6.2 8 7s.9 1.5 2 1.5zM2 13.5c0-2.2 2.7-3.5 6-3.5s6 1.3 6 3.5V14H2v-.5z" />
    </svg>
  );
}
function FolderIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="currentColor" aria-hidden>
      <path d="M2 4.5A1.5 1.5 0 0 1 3.5 3H6l1 1h5.5A1.5 1.5 0 0 1 14 5.5v7a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 2 12.5v-8z" />
    </svg>
  );
}
function SheetIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="currentColor" aria-hidden>
      <path d="M4 1h6l3 3v11H4V1zm5 0v3h3M6 8h4M6 10h4M6 6h2" stroke="currentColor" strokeWidth="1" fill="none" />
    </svg>
  );
}
function MailIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="currentColor" aria-hidden>
      <path d="M2 4.5A1.5 1.5 0 0 1 3.5 3h9A1.5 1.5 0 0 1 14 4.5v7a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 2 11.5v-7zm1.3.5 4.7 3 4.7-3H3.3z" />
    </svg>
  );
}
function PulseIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="currentColor" aria-hidden>
      <path d="M2 9h2l1-4 2 6 2-8 2 6h3v1H2V9z" />
    </svg>
  );
}
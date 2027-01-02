"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Activity,
  Building2,
  ClipboardList,
  FolderOpen,
  LayoutGrid,
  ListTodo,
  Menu,
  Package,
  Send,
  Ship,
  Sparkles,
  Truck,
  Users,
  Warehouse,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { BrandLockup } from "@/components/brand/BrandLockup";
import { DemoOptionsMenu } from "@/components/shell/DemoOptionsMenu";
import { DemoToolbarSlot } from "@/components/DemoToolbarSlot";
import { SetupBanner } from "@/components/SetupBanner";
import { HeaderUserMenu } from "@/components/HeaderUserMenu";

export const SIDEBAR_VIEWING_AS_SLOT_ID = "sidebar-viewing-as-slot";
export const MOBILE_VIEWING_AS_SLOT_ID = "mobile-viewing-as-slot";

type NavItem = { href: string; label: string; icon: LucideIcon };

const PRIMARY: NavItem[] = [
  { href: "/", label: "Pipeline", icon: LayoutGrid },
  { href: "/vendor-follow-ups", label: "Vendor follow-ups", icon: Truck },
  { href: "/shipping-quotes", label: "Shipping quotes", icon: Ship },
  { href: "/qc-photos", label: "QC photos", icon: Package },
  { href: "/invoice-match", label: "Invoices", icon: ClipboardList },
];

const SECONDARY: NavItem[] = [
  { href: "/workspace", label: "Start page", icon: Sparkles },
  { href: "/queue", label: "Queue", icon: ListTodo },
  { href: "/outbox", label: "Outbox", icon: Send },
  { href: "/erp", label: "ERP", icon: Warehouse },
  { href: "/crm", label: "CRM", icon: Users },
  { href: "/folders", label: "Customer folders", icon: FolderOpen },
  { href: "/order-log", label: "Order log", icon: ClipboardList },
  { href: "/activity", label: "Activity log", icon: Activity },
  { href: "/demos", label: "Demo suite", icon: Building2 },
];

function NavRow({ href, label, icon: Icon, active, onPick }: NavItem & { active: boolean; onPick?: () => void }) {
  return (
    <Link
      href={href}
      data-nav-label={label}
      onClick={onPick}
      className={`ui-nav-item ${active ? "ui-nav-item-active" : ""}`}
    >
      <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
      <span className="truncate">{label}</span>
    </Link>
  );
}

export function AppShellLayout({
  userEmail,
  children,
}: {
  userEmail: string | null;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [platformView, setPlatformView] = useState("home");

  useEffect(() => {
    const onView = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (detail) setPlatformView(detail);
    };
    window.addEventListener("platform-demo-view", onView);
    return () => window.removeEventListener("platform-demo-view", onView);
  }, []);

  useEffect(() => {
    if (!pathname.startsWith("/workspace")) {
      setPlatformView("home");
      return;
    }
    const sync = () => {
      const v = document.body.dataset.platformView;
      if (v) setPlatformView(v);
    };
    sync();
    const id = window.setInterval(sync, 80);
    return () => window.clearInterval(id);
  }, [pathname]);

  const isActive = (href: string) => {
    if (href === "/workspace") {
      return pathname.startsWith("/workspace") && platformView === "home";
    }
    return pathname === href || (href !== "/" && pathname.startsWith(href));
  };

  const navBody = (
    <>
      <p className="ui-nav-section-label">Demos</p>
      <div className="space-y-0.5" data-testid="app-nav-primary">
        {PRIMARY.map((item) => (
          <NavRow key={item.href} {...item} active={isActive(item.href)} onPick={() => setMobileOpen(false)} />
        ))}
      </div>
      <p className="ui-nav-section-label">Workspace</p>
      <div className="space-y-0.5" data-testid="app-nav-secondary">
        {SECONDARY.map((item) => (
          <NavRow key={item.href} {...item} active={isActive(item.href)} onPick={() => setMobileOpen(false)} />
        ))}
      </div>
    </>
  );

  return (
    <div className="app-shell flex min-h-screen min-w-0 flex-col bg-[var(--color-app-bg)] lg:flex-row">
      <aside
        className="ui-sidebar hidden w-[var(--sidebar-width)] shrink-0 flex-col lg:flex"
        data-testid="app-nav"
        aria-label="Main navigation"
      >
        <Link href="/" className="ui-brand-block">
          <BrandLockup size="headerSidebar" />
          <span className="ui-brand-sub">Oakmere demo</span>
        </Link>
        <div id={SIDEBAR_VIEWING_AS_SLOT_ID} className="px-3 pb-3" />
        <nav className="flex flex-1 flex-col gap-4 overflow-y-auto px-3 py-2">{navBody}</nav>
      </aside>

      <div className="flex min-h-0 min-w-0 w-full flex-1 flex-col">
        <header className="ui-topbar flex min-h-12 shrink-0 items-center justify-between gap-2 px-3 py-2 lg:h-14 lg:gap-3 lg:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-2 lg:hidden" data-testid="mobile-topbar">
            <button
              type="button"
              className="ui-btn-icon shrink-0"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              onClick={() => setMobileOpen((o) => !o)}
              data-testid="nav-more-toggle"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <Link href="/" className="shrink-0" data-testid="mobile-brand-lockup">
              <BrandLockup size="header" />
            </Link>
            <div id={MOBILE_VIEWING_AS_SLOT_ID} className="min-w-0 flex-1" />
          </div>
          <div className="ml-auto flex shrink-0 items-center gap-2 lg:gap-3">
            <div className="hidden lg:block">
              <DemoToolbarSlot />
            </div>
            <DemoOptionsMenu />
            {userEmail ? <HeaderUserMenu email={userEmail} /> : null}
          </div>
        </header>

        <main className="ui-main flex-1 overflow-x-hidden" data-testid="app-main-content">
          <div className="mb-5">
            <SetupBanner compact />
          </div>
          {children}
        </main>
      </div>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/30"
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
          />
          <nav
            className="absolute left-0 top-0 flex h-full w-[min(18rem,88vw)] flex-col gap-4 overflow-y-auto bg-[var(--color-paper)] p-4 shadow-xl"
            data-testid="nav-more-wrap"
          >
            {navBody}
          </nav>
        </div>
      ) : null}
    </div>
  );
}
"use client";

import { usePathname } from "next/navigation";
import { DemoToolbar } from "@/components/DemoToolbar";

/** Pipeline page has its own upload / presentation / reset row. */
export function DemoToolbarSlot() {
  const pathname = usePathname();
  if (
    pathname === "/" ||
    pathname.startsWith("/vendor-follow-ups") ||
    pathname.startsWith("/shipping-quotes") ||
    pathname.startsWith("/qc-photos") ||
    pathname.startsWith("/invoice-match") ||
    pathname.startsWith("/workspace")
  ) {
    return null;
  }
  return <DemoToolbar />;
}
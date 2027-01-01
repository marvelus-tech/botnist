"use client";

import { usePathname } from "next/navigation";
import { DemoToolbar } from "@/components/DemoToolbar";

/** Pipeline page has its own upload / presentation / reset row. */
export function DemoToolbarSlot() {
  const pathname = usePathname();
  if (pathname === "/") return null;
  return <DemoToolbar />;
}
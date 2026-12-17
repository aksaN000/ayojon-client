"use client";

import { usePathname } from "next/navigation";

export default function HideOnDashboard({ children }: { children: React.ReactNode }) {
  return usePathname().startsWith("/dashboard") ? null : children;
}

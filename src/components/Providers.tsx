"use client";

import { ThemeProvider } from "next-themes";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import type { Site } from "@/lib/site";
import { SiteProvider } from "./SiteContext";

export default function Providers({ site, children }: { site: Site; children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" disableTransitionOnChange storageKey="ayojon-theme">
      <TooltipProvider delayDuration={150}>
        <SiteProvider site={site}>{children}</SiteProvider>
        <Toaster richColors position="top-center" />
      </TooltipProvider>
    </ThemeProvider>
  );
}

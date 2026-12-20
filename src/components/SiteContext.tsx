"use client";

import { createContext, useContext } from "react";
import { DEMO_SITE, type Site } from "@/lib/site";

const SiteContext = createContext<Site>(DEMO_SITE);

export function SiteProvider({ site, children }: { site: Site; children: React.ReactNode }) {
  return <SiteContext.Provider value={site}>{children}</SiteContext.Provider>;
}

export const useSite = () => useContext(SiteContext);

import { API_URL } from "./api";

export type Site = { mode: "demo" | "live"; testPayments: boolean };

export const DEMO_SITE: Site = { mode: "demo", testPayments: true };

export async function getSite(): Promise<Site> {
  try {
    const res = await fetch(`${API_URL}/site`, { next: { revalidate: 30, tags: ["site"] } });
    if (!res.ok) return DEMO_SITE;
    return (await res.json()) as Site;
  } catch {
    return DEMO_SITE;
  }
}

export function siteNote(site: Site) {
  const parts = [
    site.mode === "demo" ? "Listings, owners and reviews are sample data." : null,
    site.testPayments ? "Payments run in Stripe test mode, so no real money moves." : null,
  ].filter(Boolean);
  return parts.length ? parts.join(" ") : null;
}

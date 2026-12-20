"use client";

import { CalendarCheck, CalendarClock, CalendarDays, CheckCircle2, Gauge, Package, ShieldCheck, Star, Wallet } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { taka } from "@/lib/format";
import { useApiData } from "@/lib/use-api-data";
import { ChartCard, MoneyAreaChart } from "../charts/charts";
import InsightsPanel, { type Kpi } from "../InsightsPanel";
import { StatCard } from "../ui";

const KPIS: Kpi[] = [
  { key: "earnings", label: "Earnings", icon: Wallet, money: true, href: "/dashboard/owner/rentals", info: "Card payments for your gear in the period, minus refunds. Deposits are included until they are returned." },
  { key: "bookings", label: "New bookings", icon: CalendarCheck, href: "/dashboard/owner/rentals", info: "Paid bookings of your equipment made in the period." },
  { key: "days", label: "Unit days rented", icon: CalendarDays, unit: "days", href: "/dashboard/owner/equipment", info: "Rental days times units, for rentals that started in the period. Two chairs for three days count as six." },
  { key: "reviews", label: "New reviews", icon: Star, href: "/dashboard/owner/rentals", info: "Reviews customers left on your equipment in the period." },
];

type OwnerAnalytics = {
  totals: {
    equipment: number;
    approved: number;
    pending: number;
    activeRentals: number;
    completedRentals: number;
    earnings: number;
    depositsHeld: number;
    upcomingHandovers: number;
    averageUtilisation: number;
  };
  monthly: { month: string; earnings: number; rentals: number }[];
  utilisation: { name: string; utilisation: number }[];
};

export default function OwnerOverview() {
  const { data, error } = useApiData<OwnerAnalytics>("/analytics/owner");
  if (error) return <p className="rounded-2xl border border-dashed p-8 text-center text-muted-foreground">{error}</p>;
  if (!data) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}
      </div>
    );
  }
  const { totals } = data;
  const best = data.monthly.reduce((a, b) => (b.earnings > a.earnings ? b : a), data.monthly[0]);

  return (
    <div className="space-y-8">
      <InsightsPanel kpis={KPIS} />
      <h2 className="text-lg font-semibold">All time</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard icon={Package} label="Total listed equipment" value={String(totals.equipment)} hint={`${totals.approved} approved, ${totals.pending} waiting for approval`} href="/dashboard/owner/equipment" />
        <StatCard icon={CheckCircle2} label="Completed rentals" value={String(totals.completedRentals)} hint={`${totals.activeRentals} active right now`} href="/dashboard/owner/rentals" />
        <StatCard icon={Wallet} label="Total earnings" value={taka(totals.earnings)} hint="Paid rentals, minus refunds and deposits still held" href="/dashboard/owner/rentals" />
        <StatCard icon={ShieldCheck} label="Deposits held" value={taka(totals.depositsHeld)} hint="Returned to customers after a good return" href="/dashboard/owner/rentals" />
        <StatCard icon={CalendarClock} label="Handovers this week" value={String(totals.upcomingHandovers)} hint="Confirmed rentals starting in the next 7 days" href="/dashboard/owner/rentals" />
        <StatCard icon={Gauge} label="Average utilisation" value={`${totals.averageUtilisation}%`} hint="Share of your stock rented over the last 30 days" href="/dashboard/owner/equipment" />
      </div>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.4fr_1fr]">
        <ChartCard title="Monthly earnings" description={best && best.earnings > 0 ? `Best month: ${new Date(`${best.month}-01`).toLocaleString("en-GB", { month: "long" })} with ${taka(best.earnings)}` : "Payments received each month"}>
          <MoneyAreaChart data={data.monthly} dataKey="earnings" label="Earnings" />
        </ChartCard>
        <ChartCard title="Utilisation by item" description="Unit-days rented in the last 30 days">
          {data.utilisation.length === 0 ? (
            <div className="py-10 text-center text-sm text-muted-foreground">
              No approved equipment yet.
              <Button asChild size="sm" variant="link"><Link href="/dashboard/owner/equipment/new">Add equipment</Link></Button>
            </div>
          ) : (
            <UtilisationList items={data.utilisation} />
          )}
        </ChartCard>
      </div>
    </div>
  );
}

function UtilisationList({ items }: { items: { name: string; utilisation: number }[] }) {
  const top = Math.max(1, ...items.map((i) => i.utilisation));
  return (
    <ul className="space-y-4 pt-1">
      {items.map((item) => (
        <li key={item.name}>
          <div className="flex items-baseline justify-between gap-4 text-sm">
            <span className="truncate">{item.name}</span>
            <span className="shrink-0 font-medium tabular-nums">{item.utilisation}%</span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-turmeric" style={{ width: `${item.utilisation ? Math.max(3, (item.utilisation / top) * 100) : 0}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

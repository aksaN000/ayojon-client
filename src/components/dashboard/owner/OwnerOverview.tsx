"use client";

import { CalendarClock, CheckCircle2, Gauge, Package, ShieldCheck, Wallet } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { taka } from "@/lib/format";
import { useApiData } from "@/lib/use-api-data";
import { ChartCard, HorizontalBars, MoneyAreaChart } from "../charts/charts";
import { StatCard } from "../ui";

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
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}
      </div>
    );
  }
  const { totals } = data;
  const best = data.monthly.reduce((a, b) => (b.earnings > a.earnings ? b : a), data.monthly[0]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard icon={Package} label="Total listed equipment" value={String(totals.equipment)} hint={`${totals.approved} approved, ${totals.pending} waiting for approval`} />
        <StatCard icon={CheckCircle2} label="Completed rentals" value={String(totals.completedRentals)} hint={`${totals.activeRentals} active right now`} />
        <StatCard icon={Wallet} label="Total earnings" value={taka(totals.earnings)} hint="Paid rentals, minus refunds and deposits still held" />
        <StatCard icon={ShieldCheck} label="Deposits held" value={taka(totals.depositsHeld)} hint="Returned to customers after a good return" />
        <StatCard icon={CalendarClock} label="Handovers this week" value={String(totals.upcomingHandovers)} hint="Confirmed rentals starting in the next 7 days" />
        <StatCard icon={Gauge} label="Average utilisation" value={`${totals.averageUtilisation}%`} hint="Share of your stock rented over the last 30 days" />
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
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
            <HorizontalBars data={data.utilisation} dataKey="utilisation" nameKey="name" label="Utilisation" suffix="%" />
          )}
        </ChartCard>
      </div>
    </div>
  );
}

"use client";

import { CheckCircle2, ClipboardList, Hourglass, Package, Users, Wallet } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { plural, taka } from "@/lib/format";
import { useApiData } from "@/lib/use-api-data";
import { ChartCard, DonutChart, HorizontalBars, MoneyAreaChart, MonthlyBookingsChart } from "../charts/charts";
import { StatCard } from "../ui";

type AdminAnalytics = {
  totals: {
    users: number;
    customers: number;
    owners: number;
    admins: number;
    equipment: number;
    pendingApprovals: number;
    bookings: number;
    activeRentals: number;
    completedRentals: number;
    cancelled: number;
    revenue: number;
  };
  monthly: { month: string; bookings: number; completed: number; revenue: number }[];
  categories: { category: string; bookings: number }[];
};

export default function AdminOverview() {
  const { data, error } = useApiData<AdminAnalytics>("/analytics/admin");
  if (error) return <p className="rounded-2xl border border-dashed p-8 text-center text-muted-foreground">{error}</p>;
  if (!data) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}
      </div>
    );
  }
  const { totals } = data;
  const cancellationRate = totals.bookings ? Math.round((totals.cancelled / totals.bookings) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard icon={Users} label="Total users" value={String(totals.users)} hint={`${plural(totals.customers, "customer")}, ${plural(totals.owners, "owner")}, ${plural(totals.admins, "admin")}`} href="/dashboard/admin/users" />
        <StatCard icon={Package} label="Total equipment" value={String(totals.equipment)} hint={`${totals.equipment - totals.pendingApprovals} reviewed, ${totals.pendingApprovals} waiting`} href="/dashboard/admin/equipment" />
        <StatCard icon={ClipboardList} label="Total bookings" value={String(totals.bookings)} hint={`${totals.activeRentals} active, ${cancellationRate}% cancelled`} href="/dashboard/admin/rentals" />
        <StatCard icon={Hourglass} label="Pending approvals" value={String(totals.pendingApprovals)} hint="Listings waiting for review" href="/dashboard/admin/equipment?status=pending" />
        <StatCard icon={CheckCircle2} label="Completed rentals" value={String(totals.completedRentals)} hint="Returned, with the deposit settled" href="/dashboard/admin/rentals?status=completed" />
        <StatCard icon={Wallet} label="Total revenue" value={taka(totals.revenue)} hint="Payments received minus refunds" href="/dashboard/admin/rentals" />
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <ChartCard title="Monthly bookings" description="By rental start month. Winter is wedding season.">
          <MonthlyBookingsChart data={data.monthly} />
        </ChartCard>
        <ChartCard title="Monthly revenue" description="Payments received each month, minus refunds">
          <MoneyAreaChart data={data.monthly} dataKey="revenue" label="Revenue" />
        </ChartCard>
        <ChartCard title="Users by role">
          <DonutChart
            data={[
              { name: "Customers", value: totals.customers },
              { name: "Owners", value: totals.owners },
              { name: "Admins", value: totals.admins },
            ]}
          />
        </ChartCard>
        <ChartCard title="Bookings by category">
          <HorizontalBars data={data.categories} dataKey="bookings" nameKey="category" label="Bookings" />
        </ChartCard>
      </div>
    </div>
  );
}

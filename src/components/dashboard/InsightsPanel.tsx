"use client";

import type { LucideIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { taka } from "@/lib/format";
import { useApiData } from "@/lib/use-api-data";
import { ActivityFeed, type ActivityEvent, AttentionList, type AttentionItem, KpiCard, type Metric, RANGE_LABEL } from "./insights";
import { RangeTabs, useRange } from "./insights-client";

export type Kpi = { key: string; label: string; icon: LucideIcon; info: string; money?: boolean; unit?: string; href?: string };
type Insights = { metrics: Record<string, Metric>; attention: AttentionItem[]; activity: ActivityEvent[] };

export default function InsightsPanel({ kpis }: { kpis: Kpi[] }) {
  const range = useRange();
  const { data, error } = useApiData<Insights>(`/insights?range=${range}`);
  const columns = kpis.length === 4 ? "xl:grid-cols-4" : "xl:grid-cols-3";

  return (
    <section className="space-y-5" aria-label="Activity for the selected period">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Showing the last <span className="font-medium text-foreground">{RANGE_LABEL[range]}</span>, compared with the {RANGE_LABEL[range]} before.
        </p>
        <RangeTabs />
      </div>
      {error ? (
        <p className="rounded-2xl border border-dashed p-8 text-center text-muted-foreground">{error}</p>
      ) : !data ? (
        <>
          <div className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${columns}`}>
            {kpis.map((kpi) => <Skeleton key={kpi.key} className="h-36 rounded-2xl" />)}
          </div>
          <Skeleton className="h-64 rounded-2xl" />
        </>
      ) : (
        <>
          <div className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${columns}`}>
            {kpis.map((kpi) => {
              const metric = data.metrics[kpi.key];
              const value = kpi.money ? taka(metric.current) : `${metric.current.toLocaleString("en-IN")}${kpi.unit ? ` ${kpi.unit}` : ""}`;
              return <KpiCard key={kpi.key} icon={kpi.icon} label={kpi.label} value={value} metric={metric} range={range} info={kpi.info} href={kpi.href} />;
            })}
          </div>
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.2fr_1fr]">
            <AttentionList items={data.attention} />
            <ActivityFeed events={data.activity} />
          </div>
        </>
      )}
    </section>
  );
}

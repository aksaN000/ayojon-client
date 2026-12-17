"use client";

import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { formatDay } from "@/lib/format";
import type { CalendarDay } from "@/lib/types";
import { authedFetch } from "@/lib/use-api";
import { cn } from "@/lib/utils";

export default function AvailabilityStrip({ equipmentId, total, refreshKey = 0 }: { equipmentId: string; total: number; refreshKey?: number }) {
  const [days, setDays] = useState<CalendarDay[] | null>(null);

  useEffect(() => {
    let active = true;
    authedFetch<{ days: CalendarDay[] }>(`/equipment/${equipmentId}/calendar?days=42`)
      .then((data) => active && setDays(data.days))
      .catch(() => active && setDays([]));
    return () => {
      active = false;
    };
  }, [equipmentId, refreshKey]);

  if (!days) return <Skeleton className="h-72 w-full rounded-[1.4rem]" />;
  if (days.length === 0) return <p className="rounded-[1.4rem] border border-dashed p-6 text-sm text-muted-foreground">The calendar could not be loaded right now.</p>;

  const lead = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();

  return (
    <div className="rounded-[1.4rem] border bg-card p-4 sm:p-5">
      <div className="grid grid-cols-7 gap-1.5 pb-2 text-center text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
        {WEEKDAYS.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1.5">
        {Array.from({ length: lead }, (_, i) => (
          <span key={`lead-${i}`} aria-hidden="true" />
        ))}
        {days.map((day, i) => {
          const ratio = total > 0 ? day.available / total : 0;
          const date = new Date(`${day.date}T00:00:00Z`);
          const showMonth = i === 0 || date.getUTCDate() === 1;
          return (
            <Tooltip key={day.date}>
              <TooltipTrigger asChild>
                <div
                  className={cn(
                    "flex h-12 flex-col justify-between rounded-lg px-2 py-1.5 text-[11px] sm:h-14",
                    ratio === 0 ? "bg-destructive/15 text-destructive" : ratio < 0.35 ? "bg-turmeric/25 text-accent-foreground dark:text-turmeric" : "bg-success/12 text-success",
                    i === 0 && "ring-2 ring-foreground/70",
                  )}
                >
                  <span className="font-medium text-foreground/70">
                    {date.getUTCDate()}
                    {showMonth && <span className="hidden sm:inline"> {formatDay(day.date, { day: undefined, month: "short", year: undefined })}</span>}
                  </span>
                  <span className="self-end font-heading text-sm font-bold leading-none">{day.available}</span>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                {formatDay(day.date, { weekday: "short" })}: {day.available} of {total} free
              </TooltipContent>
            </Tooltip>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5"><span className="size-3 rounded bg-success/30" /> Plenty free</span>
        <span className="flex items-center gap-1.5"><span className="size-3 rounded bg-turmeric/40" /> Few left</span>
        <span className="flex items-center gap-1.5"><span className="size-3 rounded bg-destructive/25" /> Booked out</span>
        <span className="flex items-center gap-1.5"><span className="size-3 rounded ring-2 ring-foreground/70" /> Today</span>
      </div>
    </div>
  );
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

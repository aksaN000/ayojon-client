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

  if (!days) return <Skeleton className="h-28 w-full rounded-xl" />;

  return (
    <div>
      <div className="grid grid-cols-7 gap-1.5">
        {days.map((day) => {
          const ratio = total > 0 ? day.available / total : 0;
          return (
            <Tooltip key={day.date}>
              <TooltipTrigger asChild>
                <div
                  className={cn(
                    "flex aspect-square flex-col items-center justify-center rounded-lg text-[11px] font-medium",
                    ratio === 0 ? "bg-destructive/15 text-destructive" : ratio < 0.35 ? "bg-turmeric/25 text-accent-foreground" : "bg-success/15 text-success",
                  )}
                >
                  <span className="opacity-70">{formatDay(day.date, { day: "numeric", month: undefined, year: undefined })}</span>
                  <span className="font-heading text-xs font-bold">{day.available}</span>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                {formatDay(day.date, { weekday: "short" })}: {day.available} of {total} free
              </TooltipContent>
            </Tooltip>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5"><span className="size-3 rounded bg-success/30" /> Plenty free</span>
        <span className="flex items-center gap-1.5"><span className="size-3 rounded bg-turmeric/40" /> Few left</span>
        <span className="flex items-center gap-1.5"><span className="size-3 rounded bg-destructive/25" /> Booked out</span>
      </div>
    </div>
  );
}

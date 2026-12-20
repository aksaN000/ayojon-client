import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  CalendarX,
  CircleCheck,
  Package,
  Star,
  UserPlus,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { InfoTip, type Range, Sparkline } from "./insights-client";

export type Metric = { current: number; previous: number; series: { t: string; v: number }[] };
export type AttentionItem = { count: number; title: string; text: string; href: string; tone?: "urgent" | "normal" };
export type ActivityEvent = { type: string; at: string; text: string; by: string | null; href: string };

export const RANGE_LABEL: Record<Range, string> = { "7d": "7 days", "30d": "30 days", "90d": "90 days", "12m": "12 months" };

function Delta({ current, previous, range }: { current: number; previous: number; range: Range }) {
  if (previous === 0 && current === 0) return <span className="text-xs text-muted-foreground">No change</span>;
  if (previous === 0) return <span className="text-xs font-medium text-success">New this period</span>;
  const pct = Math.round(((current - previous) / previous) * 100);
  if (pct === 0) return <span className="text-xs text-muted-foreground">Same as the {RANGE_LABEL[range]} before</span>;
  const up = pct >= 0;
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  return (
    <span className={cn("flex items-center gap-1 text-xs font-medium", up ? "text-success" : "text-destructive")}>
      <Icon className="size-3.5" aria-hidden />
      {pct >= 1000 ? `${Math.round(current / previous)}x` : `${Math.abs(pct)}%`}<span className="font-normal text-muted-foreground">vs the {RANGE_LABEL[range]} before</span>
    </span>
  );
}

export function KpiCard({ icon: Icon, label, value, metric, range, info, href }: { icon: LucideIcon; label: string; value: string; metric: Metric; range: Range; info: string; href?: string }) {
  const body = (
    <div className={cn("flex h-full min-w-0 flex-col gap-3 overflow-hidden rounded-2xl border bg-card p-5", href && "transition group-hover:border-turmeric/60")}>
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
          {label} <InfoTip text={info} />
        </span>
        <span className="flex size-9 items-center justify-center rounded-lg bg-secondary text-primary">
          <Icon className="size-4.5" aria-hidden />
        </span>
      </div>
      <div className="flex min-w-0 items-end justify-between gap-3">
        <p className="shrink-0 whitespace-nowrap font-heading text-3xl font-bold leading-none">{value}</p>
        <Sparkline series={metric.series} />
      </div>
      <Delta current={metric.current} previous={metric.previous} range={range} />
    </div>
  );
  if (!href) return body;
  return (
    <Link href={href} className="group block rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
      {body}
    </Link>
  );
}

export function AttentionList({ items }: { items: AttentionItem[] }) {
  const open = items.filter((item) => item.count > 0);
  return (
    <section className="rounded-2xl border bg-card">
      <h2 className="flex items-center justify-between border-b px-5 py-4 text-base font-semibold">
        Needs your attention
        <span className="text-sm font-normal text-muted-foreground">{open.length ? `${open.length} to do` : "All clear"}</span>
      </h2>
      {open.length === 0 ? (
        <p className="flex items-center gap-2.5 px-5 py-6 text-[15px] text-muted-foreground">
          <CircleCheck className="size-5 text-success" aria-hidden /> Nothing is waiting for you right now.
        </p>
      ) : (
        <ul className="divide-y">
          {open.map((item) => (
            <li key={item.title}>
              <Link href={item.href} className="group flex items-center gap-4 px-5 py-4 transition-colors hover:bg-muted/60">
                <span
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-full font-heading text-lg font-bold",
                    item.tone === "urgent" ? "bg-destructive/12 text-destructive" : "bg-turmeric/20 text-accent-foreground dark:text-turmeric",
                  )}
                >
                  {item.count}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{item.title}</span>
                  <span className="block text-sm text-muted-foreground">{item.text}</span>
                </span>
                <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

const EVENT_ICON: Record<string, LucideIcon> = { booking: CalendarCheck, cancelled: CalendarX, review: Star, person: UserPlus, listing: Package };

function ago(value: string) {
  const minutes = Math.round((Date.now() - new Date(value).getTime()) / 60000);
  if (minutes < 60) return `${Math.max(1, minutes)} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  return days < 30 ? `${days} d ago` : new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" }).format(new Date(value));
}

export function ActivityFeed({ events }: { events: ActivityEvent[] }) {
  return (
    <section className="rounded-2xl border bg-card">
      <h2 className="border-b px-5 py-4 text-base font-semibold">Recent activity</h2>
      {events.length === 0 ? (
        <p className="px-5 py-6 text-[15px] text-muted-foreground">Activity will show up here as things happen.</p>
      ) : (
        <ol className="max-h-[28rem] overflow-y-auto px-5 py-3" tabIndex={0} aria-label="Recent activity, newest first">
          {events.map((event, index) => {
            const Icon = EVENT_ICON[event.type] ?? CalendarCheck;
            return (
              <li key={`${event.type}-${event.at}-${index}`} className="relative flex gap-3 py-2.5">
                {index < events.length - 1 && <span className="absolute left-[15px] top-10 h-[calc(100%-1.5rem)] w-px bg-border" aria-hidden />}
                <span className="z-10 flex size-8 shrink-0 items-center justify-center rounded-full border bg-background">
                  <Icon className="size-3.5 text-primary" aria-hidden />
                </span>
                <Link href={event.href} className="min-w-0 flex-1 hover:underline">
                  <span className="block text-sm leading-snug">{event.text}</span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {ago(event.at)}
                    {event.by ? ` · ${event.by}` : ""}
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

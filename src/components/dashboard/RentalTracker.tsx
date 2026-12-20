"use client";

import { Check, ChevronRight, Radio } from "lucide-react";
import Image from "next/image";
import { formatDateTime, formatDay, plural, todayKey } from "@/lib/format";
import { imageSrc } from "@/lib/images";
import type { Booking } from "@/lib/types";
import { cn } from "@/lib/utils";
import { openOnRowClick } from "./clickable";

type Viewer = "customer" | "owner" | "admin";
type Tone = "info" | "warning" | "danger" | "success" | "muted";

const STEPS = ["Paid", "Handed over", "Returned", "Deposit settled"] as const;

const TONE: Record<Tone, string> = {
  info: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
  warning: "bg-turmeric/25 text-accent-foreground dark:text-turmeric",
  danger: "bg-destructive/15 text-destructive",
  success: "bg-success/15 text-success",
  muted: "bg-muted text-muted-foreground",
};

function daysBetween(fromKey: string, toKey: string) {
  return Math.round((Date.parse(`${toKey}T00:00:00Z`) - Date.parse(`${fromKey}T00:00:00Z`)) / 86_400_000);
}

function inDays(n: number, what: string) {
  if (n === 0) return `${what} today`;
  if (n === 1) return `${what} tomorrow`;
  return `${what} in ${plural(n, "day")}`;
}

export function isTracked(booking: Booking) {
  if (booking.status === "confirmed" || booking.status === "handed_over") return true;
  return booking.status === "completed" && Boolean(booking.claim && !booking.claim.settledAt);
}

export function trackerFor(booking: Booking, viewer: Viewer, today = todayKey()) {
  const start = booking.startDate.slice(0, 10);
  const end = booking.endDate.slice(0, 10);
  const owner = viewer === "owner";
  const claim = booking.claim;

  if (booking.status === "cancelled") {
    return { step: 0, progress: 0, tone: "muted" as Tone, headline: "Cancelled", next: "This rental was cancelled and refunded." };
  }

  if (booking.status === "confirmed") {
    const until = daysBetween(today, start);
    const late = until < 0;
    const headline = late ? "Handover is late" : inDays(until, owner ? "Hand over" : "Starts");
    const next = owner
      ? `${booking.delivery ? "Deliver to" : "Meet"} ${booking.customer.name}, enter their pickup code and add photos of the items.`
      : booking.delivery
        ? `${booking.owner.name} delivers on ${formatDay(start)}. Give your pickup code only when everything has arrived.`
        : `Collect from ${booking.owner.name} on ${formatDay(start)} and give your pickup code once you have checked everything.`;
    return { step: 1, progress: 0, tone: (late ? "danger" : until <= 1 ? "warning" : "info") as Tone, headline, next };
  }

  if (booking.status === "handed_over") {
    const total = Math.max(1, daysBetween(start, end) + 1);
    const used = Math.min(total, Math.max(0, daysBetween(start, today) + 1));
    const left = daysBetween(today, end);
    const overdue = left < 0;
    const headline = overdue ? `${plural(-left, "day")} overdue` : inDays(left, "Due back");
    const next = owner
      ? overdue
        ? `Record the return with ${booking.customer.name}'s return code, or wait for an admin to settle it after 3 days.`
        : `When the items come back on ${formatDay(end)}, enter the renter's return code and add photos.`
      : overdue
        ? `Please return it to ${booking.owner.name} as soon as you can and give your return code.`
        : `Hand everything back to ${booking.owner.name} by ${formatDay(end)} and give your return code.`;
    return { step: 2, progress: used / total, tone: (overdue ? "danger" : left <= 1 ? "warning" : "success") as Tone, headline, next };
  }

  if (claim && !claim.settledAt) {
    const disputed = claim.status === "disputed";
    const headline = disputed ? "Claim with Ayojon's team" : "Damage claim open";
    const next = disputed
      ? "Both sides have replied. An admin will decide and the result appears here."
      : owner
        ? `Waiting for ${booking.customer.name} to accept or dispute by ${formatDateTime(claim.respondBy)}.`
        : `Accept or dispute it by ${formatDateTime(claim.respondBy)}. With no reply the claim stands.`;
    return { step: 3, progress: 1, tone: (disputed ? "info" : "warning") as Tone, headline, next };
  }

  return { step: 4, progress: 1, tone: "success" as Tone, headline: "Completed", next: "Returned and the deposit is settled." };
}

export function StatusChip({ tone, children, live }: { tone: Tone; children: React.ReactNode; live?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold", TONE[tone])}>
      {live && <span className="size-1.5 animate-pulse rounded-full bg-current" />}
      {children}
    </span>
  );
}

function stepDate(booking: Booking, index: number) {
  if (index === 0) return formatDay(booking.createdAt, { year: undefined });
  if (index === 1) return booking.handover ? formatDay(booking.handover.at, { year: undefined }) : formatDay(booking.startDate, { year: undefined });
  if (index === 2) return booking.returned ? formatDay(booking.returned.at, { year: undefined }) : formatDay(booking.endDate, { year: undefined });
  return booking.claim?.settledAt ? formatDay(booking.claim.settledAt, { year: undefined }) : null;
}

export function ProgressSteps({ booking, step, progress }: { booking: Booking; step: number; progress: number }) {
  return (
    <ol className="grid grid-cols-4">
      {STEPS.map((label, i) => {
        const done = i < step || step === 4;
        const current = i === step && step < 4;
        const fill = i < step - 1 || step === 4 ? 1 : i === step - 1 ? (step === 2 ? progress : 0) : 0;
        const date = stepDate(booking, i);
        return (
          <li key={label} className="relative flex flex-col items-center text-center">
            {i < STEPS.length - 1 && (
              <span aria-hidden="true" className="absolute left-1/2 top-3 h-1 w-full -translate-y-1/2 overflow-hidden rounded-full bg-muted">
                <span className="block h-full rounded-full bg-success transition-[width] duration-700" style={{ width: `${Math.round(fill * 100)}%` }} />
              </span>
            )}
            <span
              className={cn(
                "relative z-10 flex size-6 items-center justify-center rounded-full border-2 text-[11px] font-bold",
                done && "border-success bg-success text-white",
                current && "border-turmeric bg-background text-foreground ring-4 ring-turmeric/25",
                !done && !current && "border-muted-foreground/30 bg-background text-muted-foreground",
              )}
            >
              {done ? <Check className="size-3.5" strokeWidth={3} /> : i + 1}
            </span>
            <span className={cn("mt-2 text-xs font-medium leading-tight", !done && !current && "text-muted-foreground")}>{label}</span>
            {date && <span className="mt-0.5 text-[11px] text-muted-foreground">{done ? date : `Due ${date}`}</span>}
          </li>
        );
      })}
    </ol>
  );
}

export function LiveTracker({ booking, viewer, className }: { booking: Booking; viewer: Viewer; className?: string }) {
  const t = trackerFor(booking, viewer);
  return (
    <div className={cn("space-y-4 rounded-xl border p-4", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <StatusChip tone={t.tone} live={isTracked(booking)}>
          {t.headline}
        </StatusChip>
        {booking.status === "handed_over" && <span className="text-xs text-muted-foreground">{Math.round(t.progress * 100)}% of the rental used</span>}
      </div>
      <ProgressSteps booking={booking} step={t.step} progress={t.progress} />
      <p className="text-sm leading-relaxed text-muted-foreground">{t.next}</p>
    </div>
  );
}

export default function ActiveRentals({
  items,
  viewer,
  onOpen,
  actions,
}: {
  items: Booking[];
  viewer: "customer" | "owner";
  onOpen: (id: string) => void;
  actions: (booking: Booking) => React.ReactNode;
}) {
  const tracked = items.filter(isTracked);
  if (tracked.length === 0) return null;
  const shown = tracked.slice(0, 6);

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="font-heading text-xl font-bold">Rental tracker</h2>
          <p className="text-sm text-muted-foreground">
            {plural(tracked.length, "rental")} in progress. {viewer === "owner" ? "What to hand over and collect next." : "Where each rental stands and what to do next."}
          </p>
        </div>
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Radio className="size-3.5 text-success" /> Live, updates every 30 seconds
        </span>
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 3xl:grid-cols-3">
        {shown.map((booking) => {
          const t = trackerFor(booking, viewer);
          const other = viewer === "owner" ? `for ${booking.customer.name}` : `from ${booking.owner.name}`;
          return (
            <article
              key={booking._id}
              onClick={openOnRowClick(() => onOpen(booking._id))}
              className="group cursor-pointer space-y-4 rounded-2xl border bg-card p-4 transition hover:border-turmeric/60 sm:p-5"
            >
              <div className="flex items-start gap-3">
                <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-muted">
                  <Image src={imageSrc(booking.equipment.image)} alt="" fill sizes="56px" className="object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <button type="button" onClick={() => onOpen(booking._id)} className="line-clamp-1 text-left font-semibold hover:underline">
                    {booking.equipment.name}
                  </button>
                  <p className="truncate text-xs text-muted-foreground">
                    {plural(booking.quantity, "unit")} {other} · {formatDay(booking.startDate, { year: undefined })} to {formatDay(booking.endDate, { year: undefined })}
                  </p>
                  <div className="mt-2">
                    <StatusChip tone={t.tone} live>
                      {t.headline}
                    </StatusChip>
                  </div>
                </div>
                <ChevronRight className="mt-1 size-4 shrink-0 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-foreground" />
              </div>
              <ProgressSteps booking={booking} step={t.step} progress={t.progress} />
              <div className="flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm leading-relaxed text-muted-foreground">{t.next}</p>
                <div className="flex shrink-0 flex-wrap gap-2">{actions(booking)}</div>
              </div>
            </article>
          );
        })}
      </div>
      {tracked.length > shown.length && <p className="text-sm text-muted-foreground">{tracked.length - shown.length} more in progress in the table below.</p>}
    </section>
  );
}

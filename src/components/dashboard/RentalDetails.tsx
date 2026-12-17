"use client";

import { ArrowUpRight, CalendarRange, MapPin, Phone, ReceiptText, UserRound } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { BOOKING_STATUS, formatDateTime, paymentBadge, RENTAL_LABEL, rentalDates, rentalLength, taka } from "@/lib/format";
import { imageSrc } from "@/lib/images";
import type { Booking } from "@/lib/types";
import { cn } from "@/lib/utils";
import ClaimDetails, { PhotoRow } from "./ClaimDetails";
import { StatusBadge } from "./ui";

type Viewer = "customer" | "owner" | "admin";

const INTERACTIVE = "a, button, input, textarea, select, label, [role=combobox], [role=checkbox], [role=switch]";

export function openOnRowClick(open: () => void) {
  return (e: React.MouseEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;
    if (!e.currentTarget.contains(target) || target.closest(INTERACTIVE)) return;
    open();
  };
}

export const CLICKABLE_ROW = "cursor-pointer";

function Section({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("space-y-3", className)}>
      <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{title}</h3>
      {children}
    </section>
  );
}

function Row({ label, value, strong }: { label: React.ReactNode; value: React.ReactNode; strong?: boolean }) {
  return (
    <div className={cn("flex items-baseline justify-between gap-4", strong && "border-t pt-2 font-semibold")}>
      <span className={strong ? undefined : "text-muted-foreground"}>{label}</span>
      <span className="text-right tabular-nums">{value}</span>
    </div>
  );
}

function Person({ role, name, email, showEmail }: { role: string; name: string; email: string; showEmail: boolean }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border p-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted">
        <UserRound className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{role}</p>
        <p className="truncate font-medium">{name}</p>
        {showEmail && <p className="truncate text-xs text-muted-foreground">{email}</p>}
      </div>
    </div>
  );
}

function timeline(booking: Booking) {
  const steps: { label: string; at: string | null; done: boolean }[] = [
    { label: "Booked and paid", at: booking.createdAt, done: true },
    { label: "Handed over", at: booking.handover?.at ?? null, done: Boolean(booking.handover) },
    { label: "Returned", at: booking.returned?.at ?? null, done: Boolean(booking.returned) },
  ];
  if (booking.status === "cancelled") return [steps[0], { label: "Cancelled and refunded", at: null, done: true }];
  if (booking.claim) steps.push({ label: booking.claim.settledAt ? "Damage claim settled" : "Damage claim open", at: booking.claim.settledAt, done: Boolean(booking.claim.settledAt) });
  steps.push({ label: "Deposit settled", at: null, done: booking.status === "completed" && (!booking.claim || Boolean(booking.claim.settledAt)) });
  return steps;
}

export default function RentalDetails({ booking, viewer, onOpenChange }: { booking: Booking | null; viewer: Viewer; onOpenChange: (open: boolean) => void }) {
  return (
    <Sheet open={Boolean(booking)} onOpenChange={onOpenChange}>
      <SheetContent className="gap-0 overflow-y-auto p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-lg [&>button:last-child]:bg-background/80 [&>button:last-child]:backdrop-blur">
        {booking && <Details booking={booking} viewer={viewer} />}
      </SheetContent>
    </Sheet>
  );
}

function Details({ booking, viewer }: { booking: Booking; viewer: Viewer }) {
  const status = BOOKING_STATUS[booking.status];
  const payment = paymentBadge(booking);
  const price = booking.price;
  const contact = booking.seed ? "Sample booking, no real number" : booking.contactNumber;

  return (
    <>
      <div className="relative aspect-[16/9] w-full shrink-0 bg-muted">
        <Image src={imageSrc(booking.equipment.image)} alt={booking.equipment.name} fill sizes="512px" className="object-cover" />
      </div>
      <SheetHeader className="gap-2 px-6 pb-2 pt-5">
        <p className="text-xs text-muted-foreground">
          {booking.equipment.category} · {RENTAL_LABEL[booking.equipment.rentalType]} rental
        </p>
        <SheetTitle className="text-xl font-bold leading-snug">{booking.equipment.name}</SheetTitle>
        <SheetDescription className="sr-only">Rental details</SheetDescription>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
          <StatusBadge tone={payment.tone}>{payment.label}</StatusBadge>
          {booking.overdue && <StatusBadge tone="danger">Overdue</StatusBadge>}
          <Link href={`/equipment/${booking.equipment.id}`} className="ml-auto flex items-center gap-1 text-sm font-medium text-primary hover:underline">
            View listing <ArrowUpRight className="size-3.5" />
          </Link>
        </div>
      </SheetHeader>

      <div className="space-y-7 px-6 pb-8 pt-4 text-sm">
        <Section title="When and where">
          <div className="space-y-2.5 rounded-xl border p-4">
            <p className="flex items-start gap-2.5">
              <CalendarRange className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <span>
                {rentalDates(booking)}
                <span className="text-muted-foreground"> · {rentalLength(booking)}, {booking.quantity} {booking.quantity === 1 ? "unit" : "units"}</span>
              </span>
            </p>
            <p className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <span>
                {booking.delivery ? "Delivery to " : "Renter picks up. Address on file: "}
                {booking.deliveryAddress}
              </span>
            </p>
            {viewer !== "customer" && (
              <p className="flex items-start gap-2.5">
                <Phone className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <span>{contact}</span>
              </p>
            )}
          </div>
        </Section>

        <Section title="People">
          <div className="grid gap-3 sm:grid-cols-2">
            {viewer !== "customer" && <Person role="Renter" name={booking.customer.name} email={booking.customer.email} showEmail={viewer === "admin"} />}
            {viewer !== "owner" && <Person role="Owner" name={booking.owner.name} email={booking.owner.email} showEmail={viewer === "admin"} />}
          </div>
        </Section>

        <Section title="Price">
          <div className="space-y-2 rounded-xl border p-4">
            <Row label={`Rental: ${taka(price.unitPrice)} × ${booking.quantity} × ${rentalLength(booking)}`} value={taka(price.rental)} />
            {price.service > 0 && <Row label="Setup crew or operator" value={taka(price.service)} />}
            {price.delivery > 0 && <Row label="Delivery and pickup" value={taka(price.delivery)} />}
            <Row label="Refundable deposit" value={taka(price.deposit)} />
            <Row label="Total paid" value={taka(price.total)} strong />
          </div>
          <Button asChild variant="outline" className="w-full">
            <Link href={`/invoice/${booking._id}`}>
              <ReceiptText /> View invoice
            </Link>
          </Button>
        </Section>

        <Section title="Progress">
          <ol className="relative space-y-4 border-l border-dashed pl-5">
            {timeline(booking).map((step) => (
              <li key={step.label} className="relative">
                <span
                  className={cn(
                    "absolute -left-[1.6rem] top-1 size-2.5 rounded-full ring-4 ring-popover",
                    step.done ? "bg-success" : "bg-muted-foreground/40",
                  )}
                />
                <p className={step.done ? "font-medium" : "text-muted-foreground"}>{step.label}</p>
                {step.at && <p className="text-xs text-muted-foreground">{formatDateTime(step.at)}</p>}
              </li>
            ))}
          </ol>
        </Section>

        {booking.claim ? (
          <Section title="Damage claim">
            <ClaimDetails booking={booking} />
          </Section>
        ) : (
          (booking.handover || booking.returned) && (
            <Section title="Condition photos">
              <div className="grid gap-3 sm:grid-cols-2">
                {booking.handover && <PhotoRow title="At handover" photos={booking.handover.photos} note={booking.handover.note || undefined} />}
                {booking.returned && <PhotoRow title="At return" photos={booking.returned.photos} note={booking.returned.note || undefined} />}
              </div>
            </Section>
          )
        )}

        {booking.notes && (
          <Section title="Renter notes">
            <p className="rounded-xl bg-muted p-4 leading-relaxed">{booking.notes}</p>
          </Section>
        )}

        <p className="text-xs text-muted-foreground">Booking ID {booking._id}</p>
      </div>
    </>
  );
}

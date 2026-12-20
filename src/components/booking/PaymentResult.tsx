"use client";

import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { plural, rentalDates, rentalLength, taka } from "@/lib/format";
import type { Booking } from "@/lib/types";
import { sendJson } from "@/lib/use-api";

export default function PaymentResult({ sessionId }: { sessionId: string | null }) {
  const [booking, setBooking] = useState<Booking | null>(null);
  const [error, setError] = useState<string | null>(sessionId ? null : "This page needs a payment reference.");
  const sent = useRef(false);

  useEffect(() => {
    if (!sessionId || sent.current) return;
    sent.current = true;
    sendJson<Booking>("/bookings/confirm", "POST", { sessionId })
      .then(setBooking)
      .catch((e: Error) => setError(e.message));
  }, [sessionId]);

  if (error) {
    return (
      <div className="text-center">
        <XCircle className="mx-auto size-16 text-destructive" />
        <h1 className="mt-6 text-3xl font-bold">We could not confirm this payment</h1>
        <p className="mt-3 text-muted-foreground">{error}</p>
        <Button asChild className="mt-8">
          <Link href="/dashboard/rentals">Go to my rentals</Link>
        </Button>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="flex flex-col items-center text-center">
        <Loader2 className="size-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Confirming your payment with Stripe...</p>
      </div>
    );
  }

  if (booking.status === "cancelled") {
    return (
      <div className="text-center">
        <XCircle className="mx-auto size-16 text-destructive" />
        <h1 className="mt-6 text-3xl font-bold">These dates are no longer available</h1>
        <p className="mx-auto mt-3 max-w-lg text-muted-foreground">
          Your payment came through after the item was booked by someone else or taken off Ayojon, so the booking was not made. We refunded the full {taka(booking.price.total)} to your card. Banks usually show it within 5 to 10 working days.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Button asChild>
            <Link href="/equipment">Find other equipment</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/dashboard/rentals">My rentals</Link>
          </Button>
        </div>
      </div>
    );
  }

  const { price } = booking;
  return (
    <div>
      <div className="text-center">
        <CheckCircle2 className="mx-auto size-16 text-success" />
        <h1 className="mt-6 text-3xl font-bold sm:text-4xl">Payment successful. You are booked!</h1>
        <p className="mt-3 text-muted-foreground">
          The booking now shows in {booking.owner.name}&apos;s dashboard.{price.deposit > 0 ? ` You will get your ${taka(price.deposit)} deposit back after returning the equipment.` : ""}
        </p>
      </div>
      <div className="mt-10 rounded-2xl border bg-card p-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Receipt</p>
        <h2 className="mt-2 text-xl font-bold">{booking.equipment.name}</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {plural(booking.quantity, "unit")} · {rentalDates(booking)} ({rentalLength(booking)})
        </p>
        <dl className="mt-5 space-y-2 text-sm">
          <div className="flex justify-between"><dt>Rental</dt><dd className="font-medium">{taka(price.rental)}</dd></div>
          {price.service > 0 && <div className="flex justify-between"><dt>Setup or operator</dt><dd className="font-medium">{taka(price.service)}</dd></div>}
          {price.delivery > 0 && <div className="flex justify-between"><dt>Delivery and pickup</dt><dd className="font-medium">{taka(price.delivery)}</dd></div>}
          {price.deposit > 0 && <div className="flex justify-between text-muted-foreground"><dt>Refundable deposit</dt><dd className="font-medium">{taka(price.deposit)}</dd></div>}
          <div className="flex justify-between border-t pt-3 font-heading text-lg font-bold"><dt>Paid</dt><dd>{taka(price.total)}</dd></div>
        </dl>
        <p className="mt-4 text-xs text-muted-foreground">{booking.delivery ? "Delivery to" : "Pickup by renter, contact address"}: {booking.deliveryAddress}</p>
      </div>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Button asChild>
          <Link href="/dashboard/rentals">View my rentals</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href={`/invoice/${booking._id}`}>View invoice</Link>
        </Button>
        <Button asChild variant="ghost">
          <Link href="/equipment">Browse more equipment</Link>
        </Button>
      </div>
    </div>
  );
}

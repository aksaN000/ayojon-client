"use client";

import { ArrowLeft, Printer } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { LogoMark } from "@/components/layout/Logo";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateTime, formatDay, perUnit, plural, rentalDates, rentalLength, taka } from "@/lib/format";
import type { Booking, PaymentStatus } from "@/lib/types";
import { authedFetch } from "@/lib/use-api";
import { cn } from "@/lib/utils";
import { useSite } from "@/components/SiteContext";

type InvoiceData = {
  number: string;
  viewer: "customer" | "owner" | "admin";
  booking: Booking;
  payment: { paidAt: string; amount: number; refunded: number; status: PaymentStatus; currency: string; reference: string | null; sample: boolean } | null;
};

const BACK: Record<InvoiceData["viewer"], string> = {
  customer: "/dashboard/rentals",
  owner: "/dashboard/owner/rentals",
  admin: "/dashboard/admin/rentals",
};

function statusOf(data: InvoiceData) {
  const { booking, payment } = data;
  if (booking.status === "cancelled") return { label: "Cancelled", className: "bg-[#fde8e8] text-[#9b1c1c]" };
  if (payment?.status === "refunded") return { label: "Refunded", className: "bg-[#eef0f3] text-[#3d424b]" };
  return { label: "Paid", className: "bg-[#e3f5e9] text-[#156c3b]" };
}

function depositNote(data: InvoiceData) {
  const { booking, payment } = data;
  const claim = booking.claim;
  if (booking.status === "cancelled") return payment?.refunded ? `${taka(payment.refunded)} was refunded to the card after the cancellation.` : null;
  if (claim && !claim.decision && claim.status !== "accepted") return `${taka(claim.amount)} of the deposit is held until the damage claim is settled.`;
  if (claim?.decision) {
    return claim.decision.keep > 0 ? `${taka(claim.decision.keep)} of the deposit was kept for damage after review by Ayojon.` : "The damage claim was refunded in full after review.";
  }
  if (claim?.status === "accepted") return `${taka(claim.amount)} of the deposit was kept for damage, accepted by the renter.`;
  if (booking.status === "completed") return "The deposit was returned after a good return.";
  return "The deposit is returned to the same card after the equipment comes back in good condition.";
}

export default function Invoice({ id }: { id: string }) {
  const site = useSite();
  const [data, setData] = useState<InvoiceData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    authedFetch<InvoiceData>(`/bookings/${id}/invoice`)
      .then((result) => {
        setData(result);
        document.title = `Invoice ${result.number} | Ayojon`;
      })
      .catch((e: Error) => setError(e.message));
  }, [id]);

  if (error) return <p className="rounded-2xl border border-dashed p-10 text-center text-muted-foreground">{error}</p>;
  if (!data) return <Skeleton className="h-[52rem] w-full rounded-3xl" />;

  const { booking, payment, number } = data;
  const price = booking.price;
  const subtotal = price.rental + price.service + price.delivery;
  const refunded = payment?.refunded ?? 0;
  const status = statusOf(data);
  const note = depositNote(data);

  const lines = [
    {
      title: `${booking.equipment.name} rental`,
      detail: `${rentalDates(booking)} · ${rentalLength(booking)}`,
      rate: `${taka(price.unitPrice)} ${perUnit(booking.equipment.rentalType)}`,
      qty: plural(booking.quantity, "unit"),
      amount: price.rental,
    },
    ...(price.service > 0 ? [{ title: "Setup crew or operator", detail: "Charged once per booking", rate: "", qty: "1", amount: price.service }] : []),
    ...(price.delivery > 0 ? [{ title: "Delivery and pickup", detail: booking.deliveryAddress, rate: "", qty: "1", amount: price.delivery }] : []),
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Button asChild variant="ghost" className="-ml-3">
          <Link href={BACK[data.viewer]}>
            <ArrowLeft /> Back to rentals
          </Link>
        </Button>
        <Button onClick={() => window.print()}>
          <Printer /> Print or save as PDF
        </Button>
      </div>

      <article className="rounded-3xl border bg-white p-6 text-[#16181d] shadow-[0_30px_80px_-40px_rgb(0_0_0/0.6)] sm:p-10 print:rounded-none print:border-0 print:p-0 print:shadow-none print:[print-color-adjust:exact]">
        <header className="flex flex-col gap-6 border-b border-[#e7e6e1] pb-8 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-[#16181d]">
              <LogoMark />
              <span className="font-heading text-2xl font-extrabold tracking-tight">ayojon</span>
            </div>
            <p className="mt-3 text-sm text-[#61656e]">Equipment rental marketplace</p>
            <p className="text-sm text-[#61656e]">Dhaka, Bangladesh</p>
          </div>
          <div className="sm:text-right">
            <p className="font-heading text-3xl font-bold tracking-tight">Invoice</p>
            <p className="mt-1 font-mono text-sm text-[#61656e]">{number}</p>
            <span className={cn("mt-3 inline-block rounded-full px-3 py-1 text-xs font-semibold", status.className)}>{status.label}</span>
          </div>
        </header>

        <section className="grid grid-cols-1 gap-6 border-b border-[#e7e6e1] py-8 text-sm sm:grid-cols-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#8a8f98]">Billed to</p>
            <p className="mt-2 font-semibold">{booking.customer.name}</p>
            <p className="text-[#61656e]">{booking.customer.email}</p>
            <p className="text-[#61656e]">{booking.seed ? "Sample booking" : booking.contactNumber}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#8a8f98]">Rented from</p>
            <p className="mt-2 font-semibold">{booking.owner.name}</p>
            <p className="text-[#61656e]">{booking.owner.email}</p>
            <p className="text-[#61656e]">{booking.delivery ? "Delivers to the renter" : "Renter picks up"}</p>
          </div>
          <dl className="space-y-2">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-[#8a8f98]">Invoice date</dt>
              <dd className="mt-1">{formatDay(payment?.paidAt ?? booking.createdAt)}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-[#8a8f98]">Rental period</dt>
              <dd className="mt-1">{rentalDates(booking)}</dd>
            </div>
          </dl>
        </section>

        <section className="py-8">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#e7e6e1] text-left text-xs uppercase tracking-wide text-[#8a8f98]">
                <th className="pb-3 font-semibold">Description</th>
                <th className="hidden pb-3 text-right font-semibold sm:table-cell">Rate</th>
                <th className="hidden pb-3 text-right font-semibold sm:table-cell">Qty</th>
                <th className="pb-3 text-right font-semibold">Amount</th>
              </tr>
            </thead>
            <tbody>
              {lines.map((line) => (
                <tr key={line.title} className="border-b border-[#efeee9] align-top">
                  <td className="py-4 pr-4">
                    <p className="font-medium">{line.title}</p>
                    <p className="mt-0.5 text-xs text-[#61656e]">{line.detail}</p>
                  </td>
                  <td className="hidden py-4 text-right text-[#3d424b] sm:table-cell">{line.rate}</td>
                  <td className="hidden py-4 pl-4 text-right text-[#3d424b] sm:table-cell">{line.qty}</td>
                  <td className="py-4 pl-4 text-right font-medium tabular-nums">{taka(line.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="ml-auto mt-6 w-full max-w-sm space-y-2.5 text-sm">
            <div className="flex justify-between gap-6">
              <span className="text-[#61656e]">Rental charges</span>
              <span className="tabular-nums">{taka(subtotal)}</span>
            </div>
            <div className="flex justify-between gap-6">
              <span className="text-[#61656e]">Refundable deposit</span>
              <span className="tabular-nums">{taka(price.deposit)}</span>
            </div>
            <div className="flex justify-between gap-6 border-t border-[#16181d] pt-3 text-base font-bold">
              <span>Total charged</span>
              <span className="tabular-nums">{taka(payment?.amount ?? price.total)}</span>
            </div>
            {refunded > 0 && (
              <>
                <div className="flex justify-between gap-6 text-[#156c3b]">
                  <span>Refunded to card</span>
                  <span className="tabular-nums">-{taka(refunded)}</span>
                </div>
                <div className="flex justify-between gap-6 rounded-lg bg-[#f6f5f1] px-3 py-2.5 font-semibold">
                  <span>Net paid</span>
                  <span className="tabular-nums">{taka((payment?.amount ?? price.total) - refunded)}</span>
                </div>
              </>
            )}
          </div>
        </section>

        <section className="grid grid-cols-1 gap-6 rounded-2xl bg-[#f6f5f1] p-5 text-sm sm:grid-cols-2 print:bg-[#f6f5f1]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#8a8f98]">Payment</p>
            <p className="mt-2">Card, processed by Stripe</p>
            {payment && <p className="text-[#61656e]">Paid {formatDateTime(payment.paidAt)}</p>}
            <p className="break-all font-mono text-xs text-[#61656e]">{payment?.reference ? `Ref ${payment.reference}` : "Sample payment for the demo"}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#8a8f98]">Deposit</p>
            <p className="mt-2 leading-relaxed text-[#3d424b]">{note}</p>
          </div>
        </section>

        <footer className="mt-8 flex flex-col gap-1 border-t border-[#e7e6e1] pt-6 text-xs text-[#8a8f98] sm:flex-row sm:justify-between">
          <p>Thank you for renting with Ayojon. Booking ID {booking._id}</p>
          {site.testPayments && <p>Stripe test mode: no real money moved.</p>}
        </footer>
      </article>
    </div>
  );
}

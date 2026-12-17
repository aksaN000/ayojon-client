import { BadgeCheck, Ban, Camera, CalendarCheck2, CreditCard, PackageCheck, ReceiptText, Undo2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "How it works",
  description: "How booking, payment, handover photos and refundable deposits work on Ayojon.",
};

const CUSTOMER = [
  { icon: CalendarCheck2, title: "Check live stock", text: "Pick dates and a quantity. Ayojon counts every confirmed booking, so the number you see is the number that is actually free on those days." },
  { icon: ReceiptText, title: "See the full price", text: "Rental, delivery, setup or operator, and the refundable deposit are added up before you pay. Prices are in taka, with nothing to negotiate." },
  { icon: CreditCard, title: "Pay with Stripe", text: "Your items are held for 30 minutes while you pay by card. If you do not finish, the hold is released automatically." },
  { icon: Undo2, title: "Get your deposit back", text: "After the return, the deposit goes back to your card. An owner can only keep part of it with photos and a written reason." },
];

const OWNER = [
  { icon: BadgeCheck, title: "Get verified", text: "Upload your NID or trade licence. Our admins check it and add the verified badge to every listing." },
  { icon: PackageCheck, title: "List with your own terms", text: "Set price per day, week or month, quantity, buffer days for cleaning, delivery fee, setup or operator fee and a cancellation policy." },
  { icon: Camera, title: "Hand over with photos", text: "Photograph the gear at handover and return. The photos are timestamped and settle any dispute about damage." },
  { icon: Ban, title: "Never double booked", text: "Bookings are checked inside a database transaction, so two customers can never take the last of your stock at the same time." },
];

function Steps({ items }: { items: typeof CUSTOMER }) {
  return (
    <div className="mt-8 grid gap-5 sm:grid-cols-2">
      {items.map(({ icon: Icon, title, text }, i) => (
        <Reveal key={title} delay={i * 0.06} className="rounded-2xl border bg-card p-6">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-secondary text-primary"><Icon className="size-5" /></span>
            <h3 className="text-lg font-semibold">{title}</h3>
          </div>
          <p className="mt-3 leading-relaxed text-muted-foreground">{text}</p>
        </Reveal>
      ))}
    </div>
  );
}

export default function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-maroon">How it works</p>
      <h1 className="mt-2 text-4xl font-bold sm:text-5xl">Booking event gear, minus the guesswork</h1>
      <p className="mt-4 max-w-3xl text-lg text-muted-foreground">
        Most rentals in Bangladesh still run on phone calls and a 50% cash advance. Ayojon replaces that with live stock, fixed prices,
        card payments and photo evidence at handover.
      </p>

      <section className="mt-14">
        <h2 className="text-2xl font-bold">For customers</h2>
        <Steps items={CUSTOMER} />
      </section>

      <section id="owners" className="mt-16 scroll-mt-24">
        <h2 className="text-2xl font-bold">For owners</h2>
        <Steps items={OWNER} />
      </section>

      <section className="mt-16 rounded-3xl bg-[#0b2a30] p-8 text-[#e3eeed] sm:p-10">
        <h2 className="text-2xl font-bold text-white">Cancellation policies</h2>
        <ul className="mt-5 space-y-3 text-sm leading-relaxed text-[#c4d7d6]">
          <li><span className="font-semibold text-white">Flexible:</span> full refund up to 24 hours before the rental starts, 50% of the rental after that.</li>
          <li><span className="font-semibold text-white">Moderate:</span> full refund up to 5 days before, 50% of the rental up to 24 hours before, no rental refund after that.</li>
          <li><span className="font-semibold text-white">Strict:</span> 50% of the rental refunded up to 7 days before, no rental refund after that.</li>
          <li>Delivery, setup and the deposit are always refunded when you cancel. If an owner cancels, you get everything back.</li>
        </ul>
      </section>

      <div className="mt-12 flex flex-col gap-3 sm:flex-row">
        <Button asChild size="lg"><Link href="/equipment">Browse equipment</Link></Button>
        <Button asChild size="lg" variant="outline"><Link href="/register?type=owner">List your equipment</Link></Button>
      </div>
    </div>
  );
}

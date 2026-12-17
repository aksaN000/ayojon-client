import { BadgeCheck, Ban, CalendarCheck2, Camera, CreditCard, EyeOff, KeyRound, LockKeyhole, PackageCheck, ReceiptText, ShieldCheck, Undo2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/motion/Reveal";
import PageHeader from "@/components/PageHeader";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "How it works",
  description: "How renting, payment, pickup and return codes, handover photos and refundable deposits work on Ayojon.",
};

const CUSTOMER = [
  { icon: CalendarCheck2, title: "Check live stock", text: "Pick dates and a quantity. Ayojon counts every confirmed booking, so the number you see is the number that is actually free on those days." },
  { icon: ReceiptText, title: "See the full price", text: "Rental, delivery, setup or operator, and the refundable deposit are added up before you pay. Prices are in taka, with nothing to negotiate." },
  { icon: CreditCard, title: "Pay with Stripe", text: "Your items are held for 30 minutes while you pay by card. If you do not finish, the hold is released automatically." },
  { icon: KeyRound, title: "Give your code at pickup and return", text: "My Rentals shows a pickup code and a return code. Give each one to the owner only when the items reach you and when you hand them back. Without your code the owner cannot record either step." },
  { icon: Undo2, title: "Get your deposit back", text: "After the return, the deposit goes back to your card. If the owner claims part of it for damage, that amount is held: you see their before and after photos and reason, and can accept or dispute it within 48 hours." },
];

const OWNER = [
  { icon: BadgeCheck, title: "Get verified", text: "Upload your NID or trade licence. Our admins check it and add the verified badge to every listing." },
  { icon: PackageCheck, title: "List with your own terms", text: "Set price per hour, day, week or month, quantity, buffer days for cleaning, delivery fee, setup or operator fee and a cancellation policy." },
  { icon: Camera, title: "Hand over with the renter's code", text: "At delivery, enter the renter's pickup code and add condition photos; at return, enter their return code. The code proves the renter was there, and the timestamped photos settle any dispute about damage." },
  { icon: Ban, title: "Never double booked", text: "Bookings are checked inside a database transaction, so two customers can never take the last of your stock at the same time." },
];

function Steps({ title, items, id }: { title: string; items: typeof CUSTOMER; id?: string }) {
  return (
    <section id={id} className="scroll-mt-24 rounded-[1.6rem] border bg-card p-6 sm:p-8">
      <h2 className="text-2xl font-bold">{title}</h2>
      <ol className="mt-8 space-y-0">
        {items.map(({ icon: Icon, title: stepTitle, text }, i) => (
          <Reveal key={stepTitle} delay={i * 0.06}>
            <li className={i < items.length - 1 ? "relative flex gap-5 pb-8" : "relative flex gap-5"}>
              {i < items.length - 1 && <span aria-hidden="true" className="absolute bottom-0 left-5 top-12 border-l-2 border-dashed border-turmeric/60" />}
              <span className="relative flex size-10 shrink-0 items-center justify-center rounded-xl bg-foreground text-background">
                <Icon className="size-5" />
              </span>
              <div>
                <p className="text-xs font-semibold text-muted-foreground">Step {i + 1}</p>
                <h3 className="text-lg font-semibold">{stepTitle}</h3>
                <p className="mt-1.5 leading-relaxed text-muted-foreground">{text}</p>
              </div>
            </li>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}

const SAFETY = [
  {
    icon: EyeOff,
    title: "Codes only the renter sees",
    text: "Each rental gets a random 6-digit pickup code and return code. Only the renter can see them; they are never shown to owners or admins, except on sample bookings in this demo.",
  },
  {
    icon: LockKeyhole,
    title: "Guessing is locked out",
    text: "Codes are checked on our server. After 5 wrong tries the rental is locked for 15 minutes, so a code cannot be guessed.",
  },
  {
    icon: Camera,
    title: "Damage claims you can dispute",
    text: "A claim needs before and after photos and a reason, and can never exceed the deposit. It is held, not paid: the renter has 48 hours to accept or dispute it, and our team decides disputes. Unreturned items are settled by our team, not refunded automatically.",
  },
  {
    icon: ShieldCheck,
    title: "Payments through Stripe",
    text: "Card details never touch Ayojon. Refunds go back to the same card, and each refund can only happen once.",
  },
];

const POLICIES = [
  { name: "Flexible", text: "Full refund up to 24 hours before the rental starts, 50% of the rental after that." },
  { name: "Moderate", text: "Full refund up to 5 days before, 50% of the rental up to 24 hours before, no rental refund after that." },
  { name: "Strict", text: "50% of the rental refunded up to 7 days before, no rental refund after that." },
];

export default function HowItWorksPage() {
  return (
    <>
      <PageHeader
        crumb="How it works"
        title="How renting on Ayojon"
        highlight="works"
        description="Most equipment in Bangladesh is still rented through phone calls and a 50% cash advance. Ayojon replaces that with live stock, fixed rental prices, card payments, and pickup and return codes backed by photos."
      />
      <div className="mx-auto max-w-7xl 2xl:max-w-[88rem] 3xl:max-w-[104rem] px-4 pt-14 sm:px-6">
        <div className="grid gap-5 lg:grid-cols-2">
          <Steps title="For renters" items={CUSTOMER} />
          <Steps title="For owners" items={OWNER} id="owners" />
        </div>

        <section className="mt-16">
          <h2 className="text-2xl font-bold">Keeping both sides safe</h2>
          <p className="mt-2 text-muted-foreground">How the codes, photos and payments protect renters and owners.</p>
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {SAFETY.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-[1.4rem] border bg-card p-6">
                <span className="flex size-10 items-center justify-center rounded-xl bg-turmeric/20">
                  <Icon className="size-5" />
                </span>
                <h3 className="mt-4 font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-16">
          <h2 className="text-2xl font-bold">Cancellation policies</h2>
          <p className="mt-2 text-muted-foreground">Every owner picks one of three policies, shown on the listing before you rent.</p>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {POLICIES.map(({ name, text }) => (
              <div key={name} className="rounded-[1.4rem] border bg-card p-6">
                <span className="rounded-full bg-turmeric/20 px-3 py-1 text-sm font-semibold">{name}</span>
                <p className="mt-4 leading-relaxed text-muted-foreground">{text}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm text-muted-foreground">Delivery, setup and the deposit are always refunded when you cancel. If an owner cancels, you get everything back.</p>
        </section>

        <div className="mt-12 flex flex-col gap-3 sm:flex-row">
          <Button asChild size="lg" className="rounded-xl">
            <Link href="/equipment">Browse rentals</Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="rounded-xl">
            <Link href="/register?type=owner">Rent out your equipment</Link>
          </Button>
        </div>
      </div>
    </>
  );
}

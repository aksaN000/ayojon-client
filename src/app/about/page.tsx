import { HeartHandshake, MapPin, Scale, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { Reveal } from "@/components/motion/Reveal";

export const metadata: Metadata = {
  title: "About us",
  description: "Why Ayojon exists and what it is trying to fix about renting event gear in Bangladesh.",
};

const VALUES = [
  { icon: Scale, title: "Fair to both sides", text: "Customers see the full price and the rules. Owners are protected by deposits and photo evidence." },
  { icon: Sparkles, title: "Built for local occasions", text: "Holud, walima, aqiqah, milad, school programmes and Eid gatherings, with the gear they really need." },
  { icon: HeartHandshake, title: "Trust you can check", text: "Verified owners, reviews only from completed rentals, and payments that go through the platform." },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-maroon">About us</p>
          <h1 className="mt-2 text-4xl font-bold sm:text-5xl">Ayojon means the arrangements for an occasion</h1>
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
            A wedding in Dhaka can need three hundred chairs, a shamiana, a sound system, lights and a generator for load-shedding, often booked
            from four different shops by phone, each with its own cash advance and its own idea of what happens if something breaks.
          </p>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            Ayojon puts all of that in one place: real stock for your dates, prices you can compare, payment through the platform, and a deposit
            that comes back unless there is photo evidence of damage. Owners get a fair way to rent out gear that would otherwise sit idle between
            events.
          </p>
          <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground"><MapPin className="size-4 text-primary" /> Made in Dhaka, for the whole of Bangladesh</p>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-muted">
          <Image src="/images/about.jpg" alt="A busy street scene in Bangladesh" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
        </div>
      </div>

      <div className="mt-16 grid gap-5 md:grid-cols-3">
        {VALUES.map(({ icon: Icon, title, text }, i) => (
          <Reveal key={title} delay={i * 0.08} className="rounded-2xl border bg-card p-6">
            <Icon className="size-7 text-primary" />
            <h2 className="mt-4 text-lg font-semibold">{title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
          </Reveal>
        ))}
      </div>

      <p className="mt-14 rounded-2xl border border-dashed p-5 text-sm text-muted-foreground">
        Ayojon is a portfolio project. Listings, owners and reviews are sample data, and payments run in Stripe test mode, so no real money moves.
      </p>
    </div>
  );
}

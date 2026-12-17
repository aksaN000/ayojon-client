import { HeartHandshake, MapPin, Scale, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { Reveal } from "@/components/motion/Reveal";
import PageHeader from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "About us",
  description: "Why Ayojon exists and what it is trying to fix about renting equipment in Bangladesh.",
};

const VALUES = [
  { icon: Scale, title: "Fair to both sides", text: "Customers see the full price and the rules. Owners are protected by deposits, pickup and return codes, and photo evidence." },
  { icon: Sparkles, title: "Built for local needs", text: "Holud and walima gear, generators for load-shedding, tools for a roof casting and farm machines for the season." },
  { icon: HeartHandshake, title: "Trust you can check", text: "Verified owners, reviews only from completed rentals, and payments that go through the platform." },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        crumb="About us"
        title="Why buy it when you can"
        highlight="rent it?"
        description="Ayojon (আয়োজন) means the arrangements made for an occasion. We built it so that anyone in Bangladesh can rent the equipment they need for exactly as long as they need it."
      />
      <div className="mx-auto max-w-7xl 2xl:max-w-[88rem] 3xl:max-w-[104rem] px-4 pt-14 sm:px-6">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[1.6rem] bg-muted">
            <Image src="/images/about.jpg" alt="A crew building a large bamboo and thatch pandal for an event" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          </div>
          <div>
            <h2 className="text-3xl font-bold leading-tight">Renting is everywhere. Trust is not.</h2>
            <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
              A wedding in Dhaka can need three hundred chairs, a shamiana, sound, lights and a generator. A builder needs a mixer for one roof
              casting, a photographer a drone for one shoot, a farmer a tractor for one season. Nobody should buy these for a few days of use.
            </p>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              Yet renting still runs on phone calls, cash advances and arguments over deposits. Ayojon puts it in one place: real stock for your
              dates, rental prices you can compare, payment through the platform, and a deposit that comes back unless there is photo evidence
              of damage. Owners earn from equipment that would otherwise sit idle.
            </p>
            <p className="mt-5 flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="size-4 text-turmeric" /> Made in Dhaka, for the whole of Bangladesh
            </p>
          </div>
        </div>

        <div className="mt-16 grid gap-4 md:grid-cols-3">
          {VALUES.map(({ icon: Icon, title, text }, i) => (
            <Reveal key={title} delay={i * 0.08} className="h-full rounded-[1.4rem] border bg-card p-6">
              <span className="flex size-11 items-center justify-center rounded-xl bg-turmeric/20 dark:text-turmeric">
                <Icon className="size-5" />
              </span>
              <h2 className="mt-5 text-lg font-semibold">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </Reveal>
          ))}
        </div>

        <p className="mt-12 rounded-2xl border border-dashed p-5 text-sm text-muted-foreground">
          Ayojon is a portfolio project. Listings, owners and reviews are sample data, and payments run in Stripe test mode, so no real money moves.
        </p>
      </div>
    </>
  );
}

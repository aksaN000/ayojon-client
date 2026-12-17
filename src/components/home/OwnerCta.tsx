import { ArrowRight, Store } from "lucide-react";
import Link from "next/link";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/button";

export default function OwnerCta() {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-24 sm:px-6">
      <Reveal className="relative overflow-hidden rounded-3xl bg-turmeric px-6 py-12 text-turmeric-foreground sm:px-12">
        <div className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-white/25" />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <Store className="size-9" />
            <h2 className="mt-4 text-3xl font-bold">Own chairs, sound or a generator that sits idle between events?</h2>
            <p className="mt-2 text-turmeric-foreground/80">
              List it on Ayojon, set your own price and terms, and get paid for every booking. Deposits and handover photos protect your gear.
            </p>
          </div>
          <Button asChild size="lg" className="h-12 shrink-0 bg-[#0b2a30] px-7 text-white hover:bg-[#0b2a30]/90">
            <Link href="/register?type=owner">
              List your equipment <ArrowRight />
            </Link>
          </Button>
        </div>
      </Reveal>
    </section>
  );
}

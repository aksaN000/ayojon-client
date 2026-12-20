import { ArrowRight, BadgeCheck, Banknote, Camera } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/motion/Reveal";
import { Highlight } from "@/components/SectionHeading";
import { Button } from "@/components/ui/button";

const PERKS = [
  { icon: Banknote, text: "Set your own rental price, deposit and terms" },
  { icon: Camera, text: "Pickup codes and photos protect your equipment" },
  { icon: BadgeCheck, text: "A verified badge that renters trust" },
];

export default function OwnerCta() {
  return (
    <section className="mx-auto max-w-7xl 2xl:max-w-[88rem] 3xl:max-w-[104rem] px-4 pt-28 sm:px-6">
      <Reveal className="grid grid-cols-1 overflow-hidden rounded-[1.8rem] border bg-card lg:grid-cols-2">
        <div className="relative min-h-64 bg-muted">
          <Image src="/images/owners.jpg" alt="Event equipment stacked in a storeroom between jobs" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
        </div>
        <div className="p-8 sm:p-12">
          <h2 className="isolate text-3xl font-bold leading-[1.08] sm:text-[2.6rem]">
            Rent out your <Highlight>equipment</Highlight>
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
            Chairs, sound, a generator or a camera that sits idle between jobs can earn every week. List it on Ayojon and get paid for every rental.
          </p>
          <ul className="mt-6 space-y-3">
            {PERKS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3">
                <span className="flex size-8 items-center justify-center rounded-lg bg-turmeric/20 text-foreground dark:text-turmeric">
                  <Icon className="size-4" />
                </span>
                {text}
              </li>
            ))}
          </ul>
          <Button asChild size="lg" className="mt-8 h-12 rounded-xl px-6">
            <Link href="/register?type=owner">
              Start renting out <ArrowRight />
            </Link>
          </Button>
        </div>
      </Reveal>
    </section>
  );
}

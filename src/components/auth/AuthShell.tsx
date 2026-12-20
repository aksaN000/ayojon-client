import { BadgeCheck, CalendarCheck2, ReceiptText } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import Garland from "@/components/layout/Garland";
import { LogoMark } from "@/components/layout/Logo";

const POINTS = [
  { icon: CalendarCheck2, text: "See exactly how many are free to rent on your dates. No phone calls, no double booking." },
  { icon: ReceiptText, text: "The full rental price before you pay, with delivery and a refundable deposit." },
  { icon: BadgeCheck, text: "Owners verified by document check, and paid only after handover." },
];

export default function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-2 px-2 pb-2 sm:px-4 lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative isolate hidden h-[calc(100svh-4.5rem)] min-h-[36rem] overflow-hidden rounded-[2rem] bg-[#121418] text-white lg:sticky lg:top-16 lg:flex lg:flex-col lg:justify-between lg:p-12 dark:ring-1 dark:ring-white/10">
        <Image src="/images/hero.jpg" alt="" fill sizes="50vw" className="-z-10 object-cover opacity-30" />
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_left,rgba(255,179,26,0.25),transparent_55%),linear-gradient(to_bottom,transparent,#121418_85%)]" />
        <Garland className="absolute inset-x-0 top-0 text-white" />
        <Link href="/" className="mt-8 flex items-center gap-2 text-white">
          <LogoMark className="size-10" />
          <span className="font-heading text-3xl font-extrabold tracking-tight">ayojon</span>
        </Link>
        <div>
          <h2 className="max-w-md text-5xl font-bold leading-[1.02]">
            Rent it for the day. <span className="text-turmeric">Return it when you are done.</span>
          </h2>
          <ul className="mt-10 space-y-4">
            {POINTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex gap-3 text-white/80">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/10">
                  <Icon className="size-4 text-turmeric" />
                </span>
                <span className="pt-1">{text}</span>
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <section className="flex items-center justify-center px-2 py-10 sm:px-6 lg:py-12">
        <div className="w-full max-w-md">
          <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
          <p className="mt-2 text-muted-foreground">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </section>
    </div>
  );
}

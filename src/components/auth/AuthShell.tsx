import { BadgeCheck, CalendarCheck2, ReceiptText } from "lucide-react";
import { LogoMark } from "@/components/layout/Logo";

const POINTS = [
  { icon: CalendarCheck2, text: "See exactly how many are free on your dates. No phone calls, no double booking." },
  { icon: ReceiptText, text: "The full price before you pay, with delivery and a refundable deposit." },
  { icon: BadgeCheck, text: "Owners verified by document check, and paid only after handover." },
];

export default function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:py-16">
      <aside className="relative hidden overflow-hidden rounded-3xl bg-[#0b2a30] p-10 text-[#e3eeed] lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-[#f2a516]/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 size-72 rounded-full bg-[#3d9a8b]/30 blur-3xl" />
        <div className="relative">
          <LogoMark className="size-12" />
          <h2 className="mt-8 text-4xl font-bold leading-tight">
            Every occasion,
            <br />
            properly arranged.
          </h2>
          <p className="mt-4 max-w-sm text-[#a9c2c1]">Chairs, shamiana, sound, lights and generators from owners you can trust.</p>
        </div>
        <ul className="relative space-y-4">
          {POINTS.map(({ icon: Icon, text }) => (
            <li key={text} className="flex gap-3 text-[#e3eeed]/90">
              <Icon className="mt-0.5 size-5 shrink-0 text-[#f2a516]" />
              {text}
            </li>
          ))}
        </ul>
      </aside>

      <section className="mx-auto w-full max-w-md self-center">
        <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
        <p className="mt-2 text-muted-foreground">{subtitle}</p>
        <div className="mt-8">{children}</div>
      </section>
    </div>
  );
}

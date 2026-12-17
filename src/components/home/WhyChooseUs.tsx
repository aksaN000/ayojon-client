import { BadgeCheck, CalendarRange, ReceiptText, ShieldCheck } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";

const POINTS = [
  {
    icon: ReceiptText,
    title: "Fair, upfront prices",
    text: "Rental, delivery, setup and the refundable deposit are added up before you pay. No phone haggling and no surprise delivery charge.",
  },
  {
    icon: BadgeCheck,
    title: "Verified owners",
    text: "Owners upload their NID or trade licence and our team checks it before they get the verified badge.",
  },
  {
    icon: CalendarRange,
    title: "Flexible rental periods",
    text: "Book by the day, week or month. Live stock for every date means you never pay an advance for chairs that are already taken.",
  },
  {
    icon: ShieldCheck,
    title: "Secure payments and deposits",
    text: "Pay by card through Stripe. Handover and return photos decide the deposit, so disputes are settled by evidence, not argument.",
  },
];

export default function WhyChooseUs() {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-24 sm:px-6">
      <div className="grid gap-12 rounded-3xl bg-[#0b2a30] p-8 text-[#e3eeed] sm:p-12 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#f2a516]">Why Ayojon</p>
          <h2 className="mt-2 text-3xl font-bold text-white sm:text-4xl">Renting gear should not feel like a gamble</h2>
          <p className="mt-4 text-[#a9c2c1]">
            Most event gear in Bangladesh is still booked by phone with a cash advance and no written terms. Ayojon puts the stock, the price and
            the rules on the page.
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          {POINTS.map(({ icon: Icon, title, text }, i) => (
            <Reveal key={title} delay={i * 0.08} className="rounded-2xl bg-white/6 p-5">
              <Icon className="size-7 text-[#f2a516]" />
              <h3 className="mt-4 text-lg font-semibold text-white">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#a9c2c1]">{text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

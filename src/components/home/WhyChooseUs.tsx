import { BadgeCheck, CalendarRange, Check, ReceiptText, ShieldCheck, X } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import SectionHeading from "@/components/SectionHeading";

const POINTS = [
  {
    icon: ReceiptText,
    title: "Affordable, upfront prices",
    usual: "Prices quoted by phone, then a delivery charge on the day",
    text: "Rental, delivery, setup and the refundable deposit are added up before you pay. Rent for a day instead of buying for a lifetime.",
  },
  {
    icon: BadgeCheck,
    title: "Verified owners",
    usual: "A Facebook page and a bKash number you cannot check",
    text: "Owners upload their NID or trade licence and our team checks it before they get the verified badge.",
  },
  {
    icon: CalendarRange,
    title: "Flexible rental periods",
    usual: "A 50% cash advance for stock that may already be taken",
    text: "Rent by the hour, day, week or month. Live stock for every date means you never pay for gear that is already rented out.",
  },
  {
    icon: ShieldCheck,
    title: "Secure payments and deposits",
    usual: "Deposit disputes settled by argument",
    text: "Pay by card through Stripe. Pickup and return codes plus before and after photos decide the deposit, and any damage claim can be disputed to our team.",
  },
];

export default function WhyChooseUs() {
  return (
    <section className="mx-auto max-w-7xl 2xl:max-w-[88rem] 3xl:max-w-[104rem] px-4 pt-28 sm:px-6">
      <SectionHeading
        title="Why rent with"
        highlight="Ayojon"
        description="Most equipment in Bangladesh is still rented by phone with a cash advance and no written terms. Here is what changes."
      />
      <div className="mt-12 grid grid-cols-1 gap-4 lg:grid-cols-[0.85fr_1.15fr]">
        <Reveal className="rounded-[1.6rem] border border-dashed bg-muted/40 p-6 sm:p-8">
          <p className="text-sm font-semibold text-muted-foreground">Renting the usual way</p>
          <ul className="mt-6 space-y-5">
            {POINTS.map(({ usual }) => (
              <li key={usual} className="flex gap-3 text-muted-foreground">
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                  <X className="size-3.5" />
                </span>
                {usual}
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={0.1} className="relative overflow-hidden rounded-[1.6rem] bg-[#16181d] p-6 text-white sm:p-8 dark:ring-1 dark:ring-white/10">
          <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-turmeric/20 blur-3xl" />
          <p className="relative flex items-center gap-2 text-sm font-semibold text-turmeric">
            <Check className="size-4" /> Renting on Ayojon
          </p>
          <div className="relative mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {POINTS.map(({ icon: Icon, title, text }) => (
              <div key={title}>
                <Icon className="size-6 text-turmeric" />
                <h3 className="mt-3 font-semibold">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-white/65">{text}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

import { CalendarSearch, CreditCard, PackageCheck, Undo2 } from "lucide-react";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import SectionHeading from "@/components/SectionHeading";

export const STEPS = [
  { icon: CalendarSearch, title: "Pick your dates", text: "Choose the gear, your rental dates and how many you need. You see exactly how many are free each day." },
  { icon: CreditCard, title: "Pay securely", text: "See the full rental price with delivery and the refundable deposit, then pay by card through Stripe." },
  { icon: PackageCheck, title: "Handover with your code", text: "The owner delivers or you pick up. You give your pickup code, and the condition is recorded with timestamped photos." },
  { icon: Undo2, title: "Return and get your deposit", text: "Give your return code when you hand it back, and the deposit comes back to your card. Any damage claim needs photos and a reason, and you can dispute it." },
];

export default function HowItWorks() {
  return (
    <section className="mx-auto max-w-7xl 2xl:max-w-[88rem] 3xl:max-w-[104rem] px-4 pt-28 sm:px-6">
      <SectionHeading align="center" title="How renting" highlight="works" description="From the first search to your deposit back, in four steps." />
      <Stagger className="relative mt-14 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
        <div aria-hidden="true" className="absolute inset-x-[12.5%] top-7 hidden border-t-2 border-dashed border-turmeric/60 lg:block" />
        {STEPS.map(({ icon: Icon, title, text }, i) => (
          <StaggerItem key={title} className="relative flex flex-col items-center text-center">
            <span className="relative flex size-14 items-center justify-center rounded-2xl bg-foreground text-background shadow-lg ring-8 ring-background dark:border dark:border-turmeric/40 dark:bg-card dark:text-turmeric">
              <Icon className="size-6" />
              <span className="absolute -right-2 -top-2 flex size-6 items-center justify-center rounded-full bg-turmeric text-xs font-bold text-turmeric-foreground">
                {i + 1}
              </span>
            </span>
            <h3 className="mt-6 text-lg font-semibold">{title}</h3>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">{text}</p>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}

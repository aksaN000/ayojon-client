import { CalendarSearch, CreditCard, PackageCheck, Undo2 } from "lucide-react";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import SectionHeading from "@/components/SectionHeading";

export const STEPS = [
  { icon: CalendarSearch, title: "Pick your dates", text: "Choose the gear, your dates and how many you need. You see exactly how many are free each day." },
  { icon: CreditCard, title: "Pay securely", text: "See the full price with delivery and the refundable deposit, then pay by card through Stripe." },
  { icon: PackageCheck, title: "Handover with photos", text: "The owner delivers or you pick up. Both sides agree the condition with timestamped photos." },
  { icon: Undo2, title: "Return and get your deposit", text: "After return, the deposit comes back to your card. Any claim needs photos and a reason." },
];

export default function HowItWorks() {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-24 sm:px-6">
      <SectionHeading align="center" eyebrow="How it works" title="From booking to deposit back in four steps" />
      <Stagger className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map(({ icon: Icon, title, text }, i) => (
          <StaggerItem key={title} className="relative h-full rounded-2xl border bg-card p-6">
            <span className="font-heading text-5xl font-bold text-primary/10">0{i + 1}</span>
            <Icon className="-mt-4 size-8 text-primary" />
            <h3 className="mt-4 text-lg font-semibold">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}

import Image from "next/image";
import Link from "next/link";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import SectionHeading from "@/components/SectionHeading";
import { apiFetch } from "@/lib/api";
import { perUnit, taka } from "@/lib/format";
import { imageSrc } from "@/lib/images";
import type { Equipment } from "@/lib/types";

export default async function RecentlyAdded() {
  const items = await apiFetch<Equipment[]>("/equipment/recent").catch(() => []);
  if (items.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 pt-24 sm:px-6">
      <SectionHeading eyebrow="Recently added" title="New on Ayojon" description="Fresh listings approved by our team this week." />
      <Stagger className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <StaggerItem key={item._id} className="h-full">
            <Link href={`/equipment/${item._id}`} className="group flex h-full gap-4 rounded-2xl border bg-card p-3 transition hover:border-primary/40 hover:shadow-md">
              <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-muted">
                <Image src={imageSrc(item.image)} alt={item.name} fill sizes="80px" className="object-cover transition group-hover:scale-105" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">{item.category}</p>
                <h3 className="line-clamp-2 text-sm font-semibold leading-snug">{item.name}</h3>
                <p className="mt-1 text-sm font-semibold text-primary">
                  {taka(item.rentalPrice)} <span className="text-xs font-normal text-muted-foreground">{perUnit(item.rentalType)}</span>
                </p>
              </div>
            </Link>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}

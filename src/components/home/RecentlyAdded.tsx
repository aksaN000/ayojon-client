import { ArrowUpRight } from "lucide-react";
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
    <section className="mx-auto max-w-7xl 2xl:max-w-[88rem] 3xl:max-w-[104rem] px-4 pt-28 sm:px-6">
      <SectionHeading title="Just listed" highlight="for rent" description="The newest equipment approved by our team." />
      <Stagger className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <StaggerItem key={item._id} className="h-full">
            <Link href={`/equipment/${item._id}`} className="group flex h-full flex-col rounded-[1.4rem] border bg-card p-2 transition hover:border-turmeric/60">
              <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-muted">
                <Image src={imageSrc(item.image)} alt={item.name} fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover transition duration-700 group-hover:scale-105" />
                <span className="absolute left-2.5 top-2.5 rounded-full bg-turmeric px-2.5 py-0.5 text-xs font-semibold text-turmeric-foreground">New</span>
              </div>
              <div className="flex flex-1 items-end justify-between gap-3 px-2 pb-1.5 pt-3">
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-semibold">{item.name}</h3>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    <span className="font-semibold text-foreground">{taka(item.rentalPrice)}</span> {perUnit(item.rentalType)}
                  </p>
                </div>
                <ArrowUpRight className="size-5 shrink-0 text-muted-foreground transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />
              </div>
            </Link>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}

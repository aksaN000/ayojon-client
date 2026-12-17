import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import SectionHeading from "@/components/SectionHeading";
import { apiFetch } from "@/lib/api";
import { CATEGORY_META } from "@/lib/categories";
import { taka } from "@/lib/format";
import type { CategoryStat } from "@/lib/types";

export default async function Categories() {
  const categories = await apiFetch<CategoryStat[]>("/equipment/categories").catch(() => []);

  return (
    <section className="mx-auto max-w-7xl px-4 pt-28 sm:px-6">
      <SectionHeading
        title="Rent by"
        highlight="category"
        description="Fifteen categories, from wedding chairs and generators to excavators, hospital beds, cricket kits and football fields. Event gear is busiest in wedding season; the rest rents all year."
      />
      <Stagger className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
        {categories.map((category) => {
          const { icon: Icon, blurb, photo } = CATEGORY_META[category.name];
          return (
            <StaggerItem key={category.name} className="h-full">
              <Link
                href={`/equipment?category=${encodeURIComponent(category.name)}`}
                className="group relative isolate flex aspect-[4/5] h-full flex-col justify-between overflow-hidden rounded-[1.4rem] bg-[#16181d] p-4 text-white sm:aspect-[5/6] sm:p-5"
              >
                <Image src={photo} alt="" fill sizes="(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 50vw" className="-z-10 object-cover opacity-80 transition duration-700 group-hover:scale-105 group-hover:opacity-90" />
                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#121418] via-[#121418]/45 to-transparent" />
                <div className="flex items-start justify-between">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-white/90 text-[#16181d] backdrop-blur">
                    <Icon className="size-5" />
                  </span>
                  <span className="flex size-9 items-center justify-center rounded-full bg-turmeric text-turmeric-foreground opacity-0 transition group-hover:opacity-100">
                    <ArrowUpRight className="size-4" />
                  </span>
                </div>
                <div>
                  <h3 className="text-lg font-semibold leading-tight sm:text-xl">{category.name}</h3>
                  <p className="mt-1 hidden text-sm text-white/70 sm:line-clamp-2">{blurb}</p>
                  <p className="mt-3 text-sm text-white/85">
                    <span className="font-semibold">{category.count}</span> {category.count === 1 ? "item" : "items"}
                    {category.minPrice !== null && <span className="text-white/60"> · from {taka(category.minPrice)}</span>}
                  </p>
                </div>
              </Link>
            </StaggerItem>
          );
        })}
      </Stagger>
    </section>
  );
}

"use client";

import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import CategorySearch from "@/components/CategorySearch";
import SectionHeading from "@/components/SectionHeading";
import { categoryMeta, matchesCategory } from "@/lib/categories";
import { taka } from "@/lib/format";
import { imageSrc } from "@/lib/images";
import type { CategoryStat } from "@/lib/types";
import { cn } from "@/lib/utils";

const SCROLL_AFTER = 15;

export default function CategoryGrid({ categories, description }: { categories: CategoryStat[]; description: string }) {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const shown = categories.filter((category) => matchesCategory(category.name, needle));

  return (
    <>
      <SectionHeading title="Rent by" highlight="category" description={description}>
        <CategorySearch value={query} onChange={setQuery} className="w-full shrink-0 md:w-72" />
      </SectionHeading>

      <div className={cn("mt-12", categories.length > SCROLL_AFTER && "scrollbar-thin max-h-[52rem] overflow-y-auto rounded-[1.4rem] pr-2")}>
        {shown.length === 0 ? (
          <p className="rounded-[1.4rem] border border-dashed p-10 text-center text-muted-foreground">
            No category matches &ldquo;{query}&rdquo;. Try another word, or search all equipment instead.
          </p>
        ) : (
          <Stagger key={needle} className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
            {shown.map((category) => {
              const { icon: Icon, blurb, photo } = categoryMeta(category.name);
              const tilePhoto = photo ?? (category.image ? imageSrc(category.image) : null);
              return (
                <StaggerItem key={category.name} className="h-full">
                  <Link
                    href={`/equipment?category=${encodeURIComponent(category.name)}`}
                    className="group relative isolate flex aspect-[4/5] h-full flex-col justify-between overflow-hidden rounded-[1.4rem] bg-[#16181d] p-4 text-white sm:aspect-[5/6] sm:p-5"
                  >
                    {tilePhoto && (
                      <Image
                        src={tilePhoto}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 50vw"
                        className="-z-10 object-cover opacity-80 transition duration-700 group-hover:scale-105 group-hover:opacity-90"
                      />
                    )}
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
                      <p className="mt-1 hidden text-sm leading-snug text-white/75 sm:line-clamp-3">{blurb}</p>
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
        )}
      </div>
    </>
  );
}

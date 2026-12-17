import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import SectionHeading from "@/components/SectionHeading";
import { apiFetch } from "@/lib/api";
import { CATEGORY_META } from "@/lib/categories";
import { taka } from "@/lib/format";
import type { CategoryStat } from "@/lib/types";
import { cn } from "@/lib/utils";

export default async function Categories() {
  const categories = await apiFetch<CategoryStat[]>("/equipment/categories").catch(() => []);

  return (
    <section className="mx-auto max-w-7xl px-4 pt-24 sm:px-6">
      <SectionHeading eyebrow="Categories" title="Whatever the occasion needs" description="From a 300-guest walima to a weekend shoot or a roof casting." />
      <Stagger className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((category) => {
          const { icon: Icon, blurb, tint } = CATEGORY_META[category.name];
          return (
            <StaggerItem key={category.name} className="h-full">
              <Link
                href={`/equipment?category=${encodeURIComponent(category.name)}`}
                className="group flex h-full flex-col rounded-2xl border bg-card p-5 transition hover:-translate-y-1 hover:border-primary/40 hover:shadow-md"
              >
                <div className="flex items-start justify-between">
                  <span className={cn("flex size-12 items-center justify-center rounded-xl", tint)}>
                    <Icon className="size-6" />
                  </span>
                  <ArrowUpRight className="size-5 text-muted-foreground transition group-hover:text-primary" />
                </div>
                <h3 className="mt-4 font-semibold">{category.name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{blurb}</p>
                <p className="mt-auto pt-4 text-sm">
                  <span className="font-semibold">{category.count}</span>{" "}
                  <span className="text-muted-foreground">{category.count === 1 ? "listing" : "listings"}</span>
                  {category.minPrice !== null && <span className="text-muted-foreground"> · from {taka(category.minPrice)}</span>}
                </p>
              </Link>
            </StaggerItem>
          );
        })}
      </Stagger>
    </section>
  );
}

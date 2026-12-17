"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import CategorySearch from "@/components/CategorySearch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { categoryMeta, matchesCategory } from "@/lib/categories";
import { DISTRICTS } from "@/lib/districts";
import { RENTAL_LABEL } from "@/lib/format";
import { RENTAL_TYPES } from "@/lib/types";
import { cn } from "@/lib/utils";

const ALL = "all";
const SORTS = [
  { value: "newest", label: "Recently added" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
];
const FILTER_KEYS = ["search", "category", "district", "rentalType", "minPrice", "maxPrice", "availability", "sort"];

function useFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();

  const update = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    next.delete("page");
    for (const [key, value] of Object.entries(changes)) {
      if (value === null || value === "" || value === ALL) next.delete(key);
      else next.set(key, value);
    }
    startTransition(() => router.replace(`${pathname}?${next.toString()}`, { scroll: false }));
  };

  return { params, pending, update };
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-b py-4 first:pt-0 last:border-0 last:pb-0">
      <h3 className="mb-2.5 text-sm font-semibold">{title}</h3>
      {children}
    </div>
  );
}

function FilterFields({ counts }: { counts: Partial<Record<string, number>> }) {
  const { params, pending, update } = useFilters();
  const [minPrice, setMinPrice] = useState(params.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(params.get("maxPrice") ?? "");

  const category = params.get("category") ?? undefined;
  const [categoryQuery, setCategoryQuery] = useState("");
  const needle = categoryQuery.trim().toLowerCase();
  const names = Object.keys(counts);
  const visibleNames = names.filter((name) => name === category || matchesCategory(name, needle));
  const rentalType = RENTAL_TYPES.find((t) => t === params.get("rentalType"));
  const district = DISTRICTS.find((d) => d === params.get("district"));
  const available = params.get("availability") === "available";
  const active = FILTER_KEYS.some((key) => key !== "search" && key !== "sort" && params.get(key));

  return (
    <div className={cn("transition-opacity", pending && "opacity-60")}>
      <Group title="Category">
        {names.length > 8 && <CategorySearch value={categoryQuery} onChange={setCategoryQuery} className="mb-2" />}
        <div className="scrollbar-thin -mr-1 max-h-[34rem] space-y-px overflow-y-auto pr-1">
          {visibleNames.length === 0 && <p className="px-2.5 py-2 text-sm text-muted-foreground">No category matches.</p>}
          {[null, ...visibleNames].filter((option) => option !== null || !needle).map((option) => {
            const selected = (option ?? undefined) === category;
            const Icon = option ? categoryMeta(option).icon : SlidersHorizontal;
            return (
              <button
                key={option ?? ALL}
                type="button"
                aria-pressed={selected}
                onClick={() => update({ category: option })}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-sm transition",
                  selected ? "bg-foreground font-medium text-background" : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <Icon className="size-4 shrink-0" />
                <span className="flex-1 truncate">{option ?? "All categories"}</span>
                {option && counts[option] !== undefined && <span className="text-xs opacity-70">{counts[option]}</span>}
              </button>
            );
          })}
        </div>
      </Group>

      <Group title="Rental type">
        <div className="flex flex-wrap gap-1.5">
          {[null, ...RENTAL_TYPES].map((option) => {
            const selected = (option ?? undefined) === rentalType;
            return (
              <button
                key={option ?? ALL}
                type="button"
                aria-pressed={selected}
                onClick={() => update({ rentalType: option })}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-medium transition",
                  selected ? "border-foreground bg-foreground text-background" : "text-muted-foreground hover:border-foreground/40 hover:text-foreground",
                )}
              >
                {option ? RENTAL_LABEL[option] : "Any"}
              </button>
            );
          })}
        </div>
      </Group>

      <Group title="Price range (৳)">
        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            update({ minPrice, maxPrice });
          }}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) update({ minPrice, maxPrice });
          }}
        >
          <Input type="number" min={0} inputMode="numeric" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} placeholder="Min" aria-label="Minimum price" />
          <span className="text-muted-foreground">to</span>
          <Input type="number" min={0} inputMode="numeric" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder="Max" aria-label="Maximum price" />
        </form>
      </Group>

      <Group title="Location">
        <Select value={district ?? ALL} onValueChange={(value) => update({ district: value })}>
          <SelectTrigger aria-label="District" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="max-h-72">
            <SelectItem value={ALL}>Any district</SelectItem>
            {DISTRICTS.map((name) => (
              <SelectItem key={name} value={name}>
                {name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Group>

      <Group title="Availability">
        <label className="flex cursor-pointer items-center justify-between gap-3 text-sm">
          Available to rent today
          <Switch checked={available} onCheckedChange={(checked) => update({ availability: checked ? "available" : null })} />
        </label>
      </Group>

      {active && (
        <Button
          variant="ghost"
          className="mt-4 w-full rounded-xl"
          onClick={() => {
            setMinPrice("");
            setMaxPrice("");
            update({ category: null, district: null, rentalType: null, minPrice: null, maxPrice: null, availability: null });
          }}
        >
          <X /> Clear filters
        </Button>
      )}
    </div>
  );
}

export function FilterSidebar({ counts }: { counts: Partial<Record<string, number>> }) {
  return (
    <aside className="hidden xl:block">
      <div className="scrollbar-thin sticky top-20 max-h-[calc(100svh-6rem)] overflow-y-auto rounded-[1.4rem] border bg-card p-5">
        <FilterFields counts={counts} />
      </div>
    </aside>
  );
}

export function SearchToolbar({ counts }: { counts: Partial<Record<string, number>> }) {
  const { params, pending, update } = useFilters();
  const [search, setSearch] = useState(params.get("search") ?? "");
  const sort = SORTS.find((s) => s.value === params.get("sort"))?.value ?? "newest";
  const activeCount = FILTER_KEYS.filter((key) => key !== "search" && key !== "sort" && params.get(key)).length;

  return (
    <div className={cn("flex flex-col gap-2 sm:flex-row", pending && "opacity-70")}>
      <form
        className="relative flex-1"
        onSubmit={(e) => {
          e.preventDefault();
          update({ search: search.trim() });
        }}
      >
        <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name or location, e.g. generator, Mirpur"
          aria-label="Search equipment"
          className="h-11 rounded-xl pl-10 pr-24"
        />
        <Button type="submit" size="sm" className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg">
          Search
        </Button>
      </form>
      <div className="flex gap-2">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" className="h-11 flex-1 rounded-xl xl:hidden">
              <SlidersHorizontal /> Filters
              {activeCount > 0 && <span className="rounded-full bg-turmeric px-1.5 text-xs text-turmeric-foreground">{activeCount}</span>}
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-80 overflow-y-auto">
            <SheetHeader>
              <SheetTitle>Filters</SheetTitle>
            </SheetHeader>
            <div className="px-4 pb-6">
              <FilterFields counts={counts} />
            </div>
          </SheetContent>
        </Sheet>
        <Select value={sort} onValueChange={(value) => update({ sort: value === "newest" ? null : value })}>
          <SelectTrigger aria-label="Sort" className="w-full rounded-xl data-[size=default]:h-11 sm:w-52">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORTS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

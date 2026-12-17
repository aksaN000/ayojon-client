"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { CATEGORY_META } from "@/lib/categories";
import { RENTAL_LABEL } from "@/lib/format";
import { CATEGORIES, RENTAL_TYPES } from "@/lib/types";
import { cn } from "@/lib/utils";

const ALL = "all";
const SORTS = [
  { value: "newest", label: "Recently added" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
];

export default function EquipmentFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [search, setSearch] = useState(params.get("search") ?? "");
  const [minPrice, setMinPrice] = useState(params.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(params.get("maxPrice") ?? "");

  const update = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    next.delete("page");
    for (const [key, value] of Object.entries(changes)) {
      if (value === null || value === "" || value === ALL) next.delete(key);
      else next.set(key, value);
    }
    startTransition(() => router.replace(`${pathname}?${next.toString()}`, { scroll: false }));
  };

  const category = CATEGORIES.find((c) => c === params.get("category"));
  const rentalType = RENTAL_TYPES.find((t) => t === params.get("rentalType"));
  const sort = SORTS.find((s) => s.value === params.get("sort"))?.value ?? "newest";
  const available = params.get("availability") === "available";
  const active = ["search", "category", "rentalType", "minPrice", "maxPrice", "availability", "sort"].some((key) => params.get(key));

  return (
    <div className={cn("space-y-3 rounded-2xl border bg-card p-4 shadow-sm transition-opacity", pending && "opacity-60")}>
      <div className="grid gap-3 lg:grid-cols-[1fr_auto]">
        <form
          className="relative"
          onSubmit={(e) => {
            e.preventDefault();
            update({ search: search.trim() });
          }}
        >
          <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by equipment name or location, e.g. chairs or Mirpur"
            aria-label="Search equipment"
            className="h-11 pl-10"
          />
        </form>
        <Select value={sort} onValueChange={(value) => update({ sort: value === "newest" ? null : value })}>
          <SelectTrigger aria-label="Sort" className="w-full data-[size=default]:h-11 lg:w-56">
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

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1.4fr_auto_auto]">
        <Select value={category ?? ALL} onValueChange={(value) => update({ category: value })}>
          <SelectTrigger aria-label="Category" className="w-full data-[size=default]:h-11">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All categories</SelectItem>
            {CATEGORIES.map((option) => {
              const Icon = CATEGORY_META[option].icon;
              return (
                <SelectItem key={option} value={option}>
                  <Icon /> {option}
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>
        <Select value={rentalType ?? ALL} onValueChange={(value) => update({ rentalType: value })}>
          <SelectTrigger aria-label="Rental type" className="w-full data-[size=default]:h-11">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Any rental type</SelectItem>
            {RENTAL_TYPES.map((option) => (
              <SelectItem key={option} value={option}>
                {RENTAL_LABEL[option]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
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
          <Input
            type="number"
            min={0}
            inputMode="numeric"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="Min ৳"
            aria-label="Minimum price"
            className="h-11"
          />
          <span className="text-muted-foreground">to</span>
          <Input
            type="number"
            min={0}
            inputMode="numeric"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Max ৳"
            aria-label="Maximum price"
            className="h-11"
          />
        </form>
        <label className="flex h-11 items-center justify-between gap-3 rounded-lg border px-3 text-sm">
          <span className="flex items-center gap-2">
            <SlidersHorizontal className="size-4 text-muted-foreground" /> Available today
          </span>
          <Switch checked={available} onCheckedChange={(checked) => update({ availability: checked ? "available" : null })} />
        </label>
        {active ? (
          <Button
            variant="ghost"
            className="h-11"
            onClick={() => {
              setSearch("");
              setMinPrice("");
              setMaxPrice("");
              update({ search: null, category: null, rentalType: null, minPrice: null, maxPrice: null, availability: null, sort: null });
            }}
          >
            <X /> Clear
          </Button>
        ) : (
          <span className="hidden lg:block" />
        )}
      </div>
    </div>
  );
}

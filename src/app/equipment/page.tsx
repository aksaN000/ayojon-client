import { PackageSearch } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { EquipmentGrid } from "@/components/equipment/EquipmentCard";
import EquipmentFilters from "@/components/equipment/EquipmentFilters";
import { CardGridSkeleton } from "@/components/equipment/Skeletons";
import Pagination from "@/components/Pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import type { Equipment, Paginated } from "@/lib/types";

export const metadata: Metadata = {
  title: "All equipment",
  description: "Browse approved event gear, generators, cameras, tools and more for rent across Bangladesh.",
};

type Params = Record<string, string | undefined>;
const KEYS = ["search", "category", "rentalType", "minPrice", "maxPrice", "availability", "sort", "page"] as const;

function queryFor(params: Params, page?: number) {
  const query = new URLSearchParams();
  for (const key of KEYS) if (params[key]) query.set(key, params[key]!);
  if (page) query.set("page", String(page));
  return query;
}

async function Results({ params }: { params: Params }) {
  const data = await apiFetch<Paginated<Equipment>>(`/equipment?${queryFor(params).toString()}`).catch(() => null);
  if (!data) {
    return <p className="rounded-2xl border border-dashed p-10 text-center text-muted-foreground">Equipment could not be loaded. Please try again.</p>;
  }
  if (data.items.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-dashed p-14 text-center">
        <PackageSearch className="size-10 text-muted-foreground" />
        <p className="mt-4 text-lg font-medium">No equipment matches these filters</p>
        <p className="mt-1 text-muted-foreground">Try a wider price range, another category or clear the filters.</p>
      </div>
    );
  }
  const from = (data.page - 1) * 9 + 1;
  return (
    <div className="space-y-8">
      <p className="text-sm text-muted-foreground">
        Showing <span className="font-semibold text-foreground">{from}</span> to{" "}
        <span className="font-semibold text-foreground">{from + data.items.length - 1}</span> of{" "}
        <span className="font-semibold text-foreground">{data.total}</span> listings
      </p>
      <EquipmentGrid items={data.items} />
      <Pagination page={data.page} pages={data.pages} hrefFor={(page) => `/equipment?${queryFor(params, page).toString()}`} />
    </div>
  );
}

export default async function EquipmentPage({ searchParams }: PageProps<"/equipment">) {
  const params = (await searchParams) as Params;
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-maroon">All equipment</p>
      <h1 className="mt-2 text-4xl font-bold sm:text-5xl">Find the right gear for your dates</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted-foreground">Every listing is approved by our team and shows how many units are free today.</p>
      <div className="mt-8">
        <Suspense fallback={<Skeleton className="h-36 w-full rounded-2xl" />}>
          <EquipmentFilters />
        </Suspense>
      </div>
      <div className="mt-8">
        <Suspense key={JSON.stringify(params)} fallback={<CardGridSkeleton count={9} />}>
          <Results params={params} />
        </Suspense>
      </div>
    </div>
  );
}

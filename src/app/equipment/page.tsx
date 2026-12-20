import { PackageSearch } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { EquipmentGrid } from "@/components/equipment/EquipmentCard";
import { FilterSidebar, SearchToolbar } from "@/components/equipment/EquipmentFilters";
import { CardGridSkeleton } from "@/components/equipment/Skeletons";
import PageHeader from "@/components/PageHeader";
import Pagination from "@/components/Pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import type { CategoryStat, Equipment, Paginated } from "@/lib/types";

export const metadata: Metadata = {
  title: "All equipment",
  description: "Browse approved equipment for rent across Bangladesh: event gear, generators, cameras, tools, vehicles, medical care and more.",
};

type Params = Record<string, string | undefined>;
const KEYS = ["search", "category", "district", "rentalType", "minPrice", "maxPrice", "availability", "sort", "page"] as const;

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
    const filtered = KEYS.some((key) => key !== "sort" && key !== "page" && params[key]);
    return (
      <div className="flex flex-col items-center rounded-2xl border border-dashed p-14 text-center">
        <PackageSearch className="size-10 text-muted-foreground" />
        <p className="mt-4 text-lg font-medium">{filtered ? "No equipment matches these filters" : "No equipment is listed yet"}</p>
        <p className="mt-1 text-muted-foreground">
          {filtered ? "Try a wider price range, another category or clear the filters." : "Owners are adding their gear. Check back soon, or list your own."}
        </p>
      </div>
    );
  }
  const from = (data.page - 1) * 9 + 1;
  return (
    <div className="space-y-6">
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
  const categories = await apiFetch<CategoryStat[]>("/equipment/categories").catch(() => []);
  const counts = Object.fromEntries(categories.map((c) => [c.name, c.count]));
  return (
    <>
      <PageHeader
        crumb="All equipment"
        title="Everything you can"
        highlight="rent"
        description="Every listing is approved by our team and shows how many units are free to rent today."
      />
      <div className="mx-auto grid grid-cols-1 max-w-7xl 2xl:max-w-[88rem] 3xl:max-w-[104rem] gap-6 px-4 pt-10 sm:px-6 xl:grid-cols-[17.5rem_1fr]">
        <Suspense key={`side-${JSON.stringify(params)}`} fallback={<Skeleton className="hidden h-[36rem] rounded-[1.4rem] xl:block" />}>
          <FilterSidebar counts={counts} />
        </Suspense>
        <div className="min-w-0 space-y-6">
          <Suspense key={`bar-${JSON.stringify(params)}`} fallback={<Skeleton className="h-11 w-full rounded-xl" />}>
            <SearchToolbar counts={counts} />
          </Suspense>
          <Suspense key={JSON.stringify(params)} fallback={<CardGridSkeleton count={9} />}>
            <Results params={params} />
          </Suspense>
        </div>
      </div>
    </>
  );
}

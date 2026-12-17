import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import Categories from "@/components/home/Categories";
import FeaturedEquipment from "@/components/home/FeaturedEquipment";
import Hero from "@/components/home/Hero";
import HowItWorks from "@/components/home/HowItWorks";
import OwnerCta from "@/components/home/OwnerCta";
import RecentlyAdded from "@/components/home/RecentlyAdded";
import Reviews from "@/components/home/Reviews";
import TrustedOwners from "@/components/home/TrustedOwners";
import WhyChooseUs from "@/components/home/WhyChooseUs";
import { CardGridSkeleton } from "@/components/equipment/Skeletons";
import { apiFetch } from "@/lib/api";
import type { Equipment, Paginated } from "@/lib/types";

export default async function Home() {
  const [stats, showcase] = await Promise.all([
    apiFetch<{ listings: number; owners: number; rentals: number }>("/equipment/stats").catch(() => ({ listings: 0, owners: 0, rentals: 0 })),
    apiFetch<Paginated<Equipment>>("/equipment?limit=14&sort=newest")
      .then((data) => data.items)
      .catch(() => []),
  ]);

  return (
    <>
      <Hero stats={stats} showcase={showcase} />
      <Suspense fallback={<div className="mx-auto max-w-7xl 2xl:max-w-[88rem] 3xl:max-w-[104rem] px-4 pt-24 sm:px-6"><CardGridSkeleton count={6} /></div>}>
        <FeaturedEquipment />
      </Suspense>
      <Suspense fallback={<div className="mx-auto max-w-7xl 2xl:max-w-[88rem] 3xl:max-w-[104rem] px-4 pt-28 sm:px-6"><Skeleton className="h-72 w-full rounded-2xl" /></div>}>
        <Categories />
      </Suspense>
      <HowItWorks />
      <WhyChooseUs />
      <Suspense fallback={null}>
        <RecentlyAdded />
      </Suspense>
      <Suspense fallback={null}>
        <TrustedOwners />
      </Suspense>
      <Suspense fallback={null}>
        <Reviews />
      </Suspense>
      <OwnerCta />
    </>
  );
}

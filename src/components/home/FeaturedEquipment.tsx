import { ArrowRight } from "lucide-react";
import Link from "next/link";
import EquipmentCard from "@/components/equipment/EquipmentCard";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import SectionHeading from "@/components/SectionHeading";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import type { Equipment } from "@/lib/types";

export default async function FeaturedEquipment() {
  const items = await apiFetch<Equipment[]>("/equipment/featured").catch(() => null);

  return (
    <section className="mx-auto max-w-7xl 2xl:max-w-[88rem] 3xl:max-w-[104rem] px-4 pt-24 sm:px-6">
      <SectionHeading title="Most rented" highlight="this season" description="Approved listings, ranked by how often they are rented. Stock is live for today.">
        <Button asChild variant="outline" className="rounded-xl">
          <Link href="/equipment">
            Browse all rentals <ArrowRight />
          </Link>
        </Button>
      </SectionHeading>
      {!items ? (
        <p className="mt-12 rounded-2xl border border-dashed p-10 text-center text-muted-foreground">Equipment could not be loaded right now. Please refresh in a moment.</p>
      ) : (
        <Stagger className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, i) => (
            <StaggerItem key={item._id} className="h-full">
              <EquipmentCard item={item} priority={i < 3} />
            </StaggerItem>
          ))}
        </Stagger>
      )}
    </section>
  );
}

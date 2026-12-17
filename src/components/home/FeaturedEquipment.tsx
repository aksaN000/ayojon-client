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
    <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6">
      <SectionHeading eyebrow="Featured equipment" title="Most booked this season" description="Approved listings from verified owners, with live stock for today.">
        <Button asChild variant="outline">
          <Link href="/equipment">
            Browse all equipment <ArrowRight />
          </Link>
        </Button>
      </SectionHeading>
      {!items ? (
        <p className="mt-10 rounded-2xl border border-dashed p-10 text-center text-muted-foreground">Equipment could not be loaded right now. Please refresh in a moment.</p>
      ) : (
        <Stagger className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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

import { BadgeCheck, MapPin, Star } from "lucide-react";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import SectionHeading from "@/components/SectionHeading";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { apiFetch } from "@/lib/api";
import type { TrustedOwner } from "@/lib/types";
import { initials } from "@/lib/utils";

export default async function TrustedOwners() {
  const owners = await apiFetch<TrustedOwner[]>("/equipment/owners").catch(() => []);
  if (owners.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl 2xl:max-w-[88rem] 3xl:max-w-[104rem] px-4 pt-28 sm:px-6">
      <SectionHeading title="Rent from owners" highlight="you can trust" description="Decorators, rental shops and studios that have passed our document check." />
      <Stagger className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {owners.map((owner) => (
          <StaggerItem key={owner._id} className="h-full rounded-[1.4rem] border bg-card p-5 transition hover:border-turmeric/60">
            <div className="flex items-center gap-3">
              <Avatar className="size-12 ring-2 ring-turmeric/50 ring-offset-2 ring-offset-card">
                {owner.image && <AvatarImage src={owner.image} alt={owner.name} />}
                <AvatarFallback className="bg-turmeric/25 font-semibold text-foreground">{initials(owner.name)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate font-semibold">{owner.name}</p>
                <p className="flex items-center gap-1 text-xs font-medium text-success">
                  <BadgeCheck className="size-3.5" /> Verified owner
                </p>
              </div>
            </div>
            <dl className="mt-5 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-muted p-2">
                <dd className="font-heading font-bold">{owner.listings}</dd>
                <dt className="text-[11px] text-muted-foreground">listings</dt>
              </div>
              <div className="rounded-xl bg-muted p-2">
                <dd className="font-heading font-bold">{owner.rentals}</dd>
                <dt className="text-[11px] text-muted-foreground">rentals</dt>
              </div>
              <div className="rounded-xl bg-muted p-2">
                <dd className="flex items-center justify-center gap-0.5 font-heading font-bold">
                  {owner.rating ?? "-"} {owner.rating !== null && <Star className="size-3 fill-turmeric text-turmeric" />}
                </dd>
                <dt className="text-[11px] text-muted-foreground">rating</dt>
              </div>
            </dl>
            <p className="mt-4 flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="size-3.5" /> {owner.areas.slice(0, 2).join(", ")}
            </p>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}

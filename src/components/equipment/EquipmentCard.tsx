import { BadgeCheck, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { perUnit, RENTAL_LABEL, taka } from "@/lib/format";
import type { Equipment } from "@/lib/types";
import { imageSrc } from "@/lib/images";
import { cn } from "@/lib/utils";
import { RatingSummary } from "./Rating";

export function AvailabilityBadge({ available, total, className }: { available: number; total: number; className?: string }) {
  const none = available <= 0;
  return (
    <Badge
      className={cn(
        "border-0 font-medium",
        none ? "bg-destructive/90 text-white" : "bg-success text-success-foreground",
        className,
      )}
    >
      {none ? "Booked out today" : total > 1 ? `${available} of ${total} free today` : "Available today"}
    </Badge>
  );
}

export default function EquipmentCard({ item, priority }: { item: Equipment; priority?: boolean }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <Image
          src={imageSrc(item.image)}
          alt={item.name}
          fill
          priority={priority}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <Badge variant="secondary" className="border-0 bg-background/90 backdrop-blur">
            {item.category}
          </Badge>
          <AvailabilityBadge available={item.availableToday} total={item.totalQuantity} />
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="line-clamp-2 min-h-[3rem] text-lg font-semibold leading-snug">{item.name}</h3>
        </div>
        <div className="space-y-1.5 text-sm text-muted-foreground">
          <p className="flex items-center gap-1.5">
            <MapPin className="size-4 shrink-0 text-primary" />
            <span className="truncate">
              {item.location.area}, {item.location.district}
            </span>
          </p>
          <p className="flex items-center gap-1.5">
            {item.owner.verified && <BadgeCheck className="size-4 shrink-0 text-success" />}
            <span className="truncate">
              {item.owner.name}
              {item.owner.verified ? " · Verified" : ""}
            </span>
          </p>
        </div>
        <div className="mt-auto flex items-end justify-between gap-3 border-t pt-4">
          <div>
            <p className="font-heading text-xl font-bold text-primary">
              {taka(item.rentalPrice)}
              <span className="ml-1 text-xs font-medium text-muted-foreground">{perUnit(item.rentalType)}</span>
            </p>
            <p className="text-xs text-muted-foreground">{RENTAL_LABEL[item.rentalType]} rental</p>
          </div>
          <RatingSummary avg={item.ratingAvg} count={item.ratingCount} />
        </div>
        <Button asChild className="w-full">
          <Link href={`/equipment/${item._id}`}>View Details</Link>
        </Button>
      </div>
    </article>
  );
}

export function EquipmentGrid({ items }: { items: Equipment[] }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item, i) => (
        <EquipmentCard key={item._id} item={item} priority={i < 3} />
      ))}
    </div>
  );
}

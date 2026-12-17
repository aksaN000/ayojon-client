import { ArrowUpRight, BadgeCheck, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { perUnit, RENTAL_LABEL, taka } from "@/lib/format";
import type { Equipment } from "@/lib/types";
import { CATEGORY_META } from "@/lib/categories";
import { imageSrc } from "@/lib/images";
import { cn } from "@/lib/utils";
import { RatingSummary } from "./Rating";

export function AvailabilityBadge({ available, total, className }: { available: number; total: number; className?: string }) {
  const none = available <= 0;
  return (
    <Badge className={cn("gap-1.5 border-0 bg-background/92 font-medium text-foreground shadow-sm backdrop-blur", className)}>
      <span className={cn("size-1.5 rounded-full", none ? "bg-destructive" : "bg-success")} />
      {none ? "Rented out today" : total > 1 ? `${available} of ${total} free today` : "Available today"}
    </Badge>
  );
}

export default function EquipmentCard({ item, priority }: { item: Equipment; priority?: boolean }) {
  const Icon = CATEGORY_META[item.category].icon;
  return (
    <article className="group flex h-full flex-col rounded-[1.4rem] border bg-card p-2 transition duration-300 hover:-translate-y-1 hover:border-turmeric/60 hover:shadow-[0_24px_50px_-28px_rgb(0_0_0/0.45)]">
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted">
        <Image
          src={imageSrc(item.image)}
          alt={item.name}
          fill
          priority={priority}
          sizes="(min-width: 1280px) 28vw, (min-width: 640px) 45vw, 100vw"
          className="object-cover transition duration-700 group-hover:scale-[1.04]"
        />
        <AvailabilityBadge available={item.availableToday} total={item.totalQuantity} className="absolute left-2.5 top-2.5" />
        <span className="absolute bottom-2.5 right-2.5 rounded-full bg-[#16181d]/80 px-2.5 py-1 text-xs font-medium text-white backdrop-blur">
          {RENTAL_LABEL[item.rentalType]} rental
        </span>
      </div>
      <div className="flex flex-1 flex-col px-2.5 pb-2 pt-4">
        <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
          <span className="flex min-w-0 items-center gap-1.5">
            <Icon className="size-3.5 shrink-0" />
            <span className="truncate">{item.category}</span>
          </span>
          <RatingSummary avg={item.ratingAvg} count={item.ratingCount} />
        </div>
        <h3 className="mt-2 line-clamp-2 min-h-[2.9rem] text-[1.08rem] font-semibold leading-snug">{item.name}</h3>
        <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="size-3.5 shrink-0" />
          <span className="truncate">
            {item.location.area}, {item.location.district}
          </span>
          {item.owner.verified && (
            <span className="ml-auto flex shrink-0 items-center gap-1 text-xs font-medium text-success">
              <BadgeCheck className="size-3.5" /> Verified
            </span>
          )}
        </p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <p className="leading-tight">
            <span className="font-heading text-[1.35rem] font-bold">{taka(item.rentalPrice)}</span>
            <span className="text-sm text-muted-foreground"> {perUnit(item.rentalType)}</span>
          </p>
          <Button asChild variant="outline" className="rounded-xl group-hover:border-foreground group-hover:bg-foreground group-hover:text-background">
            <Link href={`/equipment/${item._id}`}>
              View Details <ArrowUpRight />
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}

export function EquipmentGrid({ items, className }: { items: Equipment[]; className?: string }) {
  return (
    <div className={cn("grid gap-5 sm:grid-cols-2 lg:grid-cols-3", className)}>
      {items.map((item, i) => (
        <EquipmentCard key={item._id} item={item} priority={i < 3} />
      ))}
    </div>
  );
}

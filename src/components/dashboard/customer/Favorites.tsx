"use client";

import { Heart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AvailabilityBadge } from "@/components/equipment/EquipmentCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { perUnit, taka } from "@/lib/format";
import { imageSrc } from "@/lib/images";
import type { Equipment } from "@/lib/types";
import { sendJson } from "@/lib/use-api";
import { useApiData } from "@/lib/use-api-data";
import { ChevronHead, ClickHint, CLICKABLE_ROW, openOnRowClick, RowChevron } from "../clickable";
import { EmptyState, TableCard } from "../ui";

export default function Favorites() {
  const { data, error, reload } = useApiData<{ _id: string; equipment: Equipment; createdAt: string }[]>("/favorites");
  const router = useRouter();

  const remove = async (equipmentId: string) => {
    try {
      const { message } = await sendJson<{ message: string }>(`/favorites/${equipmentId}`, "DELETE");
      toast.success(message);
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  if (error) return <p className="rounded-2xl border border-dashed p-8 text-center text-muted-foreground">{error}</p>;
  if (!data) return <Skeleton className="h-72 w-full rounded-2xl" />;
  if (data.length === 0) {
    return (
      <EmptyState icon={Heart} title="No favorites yet" text="Tap Add to favorites on any equipment page to keep it here for later.">
        <Button asChild>
          <Link href="/equipment">Browse equipment</Link>
        </Button>
      </EmptyState>
    );
  }

  return (
    <div className="space-y-4">
      <ClickHint>Click a listing to open its page.</ClickHint>
      <TableCard>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Equipment</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Location</TableHead>
              <TableHead className="text-right">Price</TableHead>
              <TableHead>Today</TableHead>
              <TableHead className="text-right">Actions</TableHead>
              <ChevronHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map(({ equipment: item }) => (
              <TableRow key={item._id} className={CLICKABLE_ROW} onClick={openOnRowClick(() => router.push(`/equipment/${item._id}`))}>
                <TableCell className="min-w-56 max-w-72 whitespace-normal">
                  <div className="flex items-center gap-3">
                    <div className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-muted">
                      <Image src={imageSrc(item.image)} alt="" fill sizes="44px" className="object-cover" />
                    </div>
                    <span className="line-clamp-2 font-medium leading-snug">{item.name}</span>
                  </div>
                </TableCell>
                <TableCell className="whitespace-nowrap text-muted-foreground">{item.category}</TableCell>
                <TableCell className="whitespace-nowrap text-muted-foreground">{item.location.area}</TableCell>
                <TableCell className="whitespace-nowrap text-right font-medium">
                  {taka(item.rentalPrice)} <span className="text-xs text-muted-foreground">{perUnit(item.rentalType)}</span>
                </TableCell>
                <TableCell>
                  <AvailabilityBadge available={item.availableToday ?? item.totalQuantity} total={item.totalQuantity} />
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button asChild size="sm" variant="outline">
                      <Link href={`/equipment/${item._id}`}>View Details</Link>
                    </Button>
                    <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => remove(item._id)}>
                      Remove
                    </Button>
                  </div>
                </TableCell>
                <RowChevron />
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableCard>
    </div>
  );
}

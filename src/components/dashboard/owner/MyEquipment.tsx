"use client";

import { Package, PackagePlus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { perUnit, plural, taka } from "@/lib/format";
import { imageSrc } from "@/lib/images";
import type { Equipment } from "@/lib/types";
import { sendJson } from "@/lib/use-api";
import { useApiData } from "@/lib/use-api-data";
import { ChevronHead, ClickHint, CLICKABLE_ROW, openOnRowClick, RowChevron } from "../clickable";
import { EmptyState, StatusBadge, TableCard } from "../ui";
import { downloadCsv, SortHead, sortRows, TableSummary, useSort } from "../table-tools";

export const EQUIPMENT_STATUS = {
  pending: { label: "Pending", tone: "warning" },
  approved: { label: "Approved", tone: "success" },
  rejected: { label: "Rejected", tone: "danger" },
} as const;

export function DeleteEquipment({ item, onDone }: { item: Equipment; onDone: () => void }) {
  const remove = async () => {
    try {
      const { message } = await sendJson<{ message: string }>(`/equipment/${item._id}`, "DELETE");
      toast.success(message);
      onDone();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive">Delete</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete {item.name}?</AlertDialogTitle>
          <AlertDialogDescription>The listing is removed for good. Equipment with active rentals cannot be deleted until those rentals finish.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep it</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={remove}>Delete</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default function MyEquipment() {
  const { data, error, reload } = useApiData<Equipment[]>("/equipment/mine");
  const router = useRouter();
  const { sort, toggle } = useSort();

  if (error) return <p className="rounded-2xl border border-dashed p-8 text-center text-muted-foreground">{error}</p>;
  if (!data) return <Skeleton className="h-96 w-full rounded-2xl" />;
  if (data.length === 0) {
    return (
      <EmptyState icon={Package} title="No equipment yet" text="Add your first item. Once an admin approves it, customers can book it.">
        <Button asChild><Link href="/dashboard/owner/equipment/new"><PackagePlus /> Add equipment</Link></Button>
      </EmptyState>
    );
  }

  return (
    <div className="space-y-4">
      <ClickHint>Click a listing to open its page.</ClickHint>
      <TableSummary
        page={1}
        limit={data.length}
        total={data.length}
        noun="listings"
        onExport={() =>
          downloadCsv(
            `ayojon-my-equipment-${new Date().toISOString().slice(0, 10)}.csv`,
            ["Equipment", "Category", "Price (BDT)", "Per", "Free today", "Total quantity", "Status", "Listed on"],
            data.map((e) => [e.name, e.category, e.rentalPrice, e.rentalType, e.availableToday, e.totalQuantity, e.status, e.createdAt.slice(0, 10)]),
          )
        }
      />
      <TableCard>
        <Table>
          <TableHeader>
            <TableRow>
              <SortHead label="Equipment name" column="name" sort={sort} onSort={toggle} />
              <SortHead label="Category" column="category" sort={sort} onSort={toggle} />
              <SortHead label="Rental price" column="price" sort={sort} onSort={toggle} first="desc" className="text-right" />
              <SortHead label="Available quantity" column="available" sort={sort} onSort={toggle} first="desc" className="text-right" />
              <SortHead label="Status" column="status" sort={sort} onSort={toggle} />
              <TableHead className="text-right">Actions</TableHead>
              <ChevronHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortRows(data, sort, (item, key) =>
              key === "price" ? item.rentalPrice : key === "available" ? (item.availableToday ?? 0) : key === "category" ? item.category : key === "status" ? item.status : item.name,
            ).map((item) => (
              <TableRow key={item._id} className={CLICKABLE_ROW} onClick={openOnRowClick(() => router.push(`/equipment/${item._id}`))}>
                <TableCell className="min-w-56 max-w-72 whitespace-normal">
                  <div className="flex items-center gap-3">
                    <div className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-muted">
                      <Image src={imageSrc(item.image)} alt="" fill sizes="44px" className="object-cover" />
                    </div>
                    <div className="min-w-0">
                      <p className="line-clamp-2 font-medium leading-snug">{item.name}</p>
                      <p className="text-xs text-muted-foreground">{plural(item.bookingCount, "rental")} · {item.location.area}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="whitespace-nowrap text-muted-foreground">{item.category}</TableCell>
                <TableCell className="whitespace-nowrap text-right font-medium">
                  {taka(item.rentalPrice)} <span className="text-xs text-muted-foreground">{perUnit(item.rentalType)}</span>
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {item.availableToday} <span className="text-muted-foreground">/ {item.totalQuantity}</span>
                </TableCell>
                <TableCell>
                  <StatusBadge tone={EQUIPMENT_STATUS[item.status].tone}>{EQUIPMENT_STATUS[item.status].label}</StatusBadge>
                  {item.status === "rejected" && item.rejectionReason && <p className="mt-1 max-w-56 text-xs text-destructive">{item.rejectionReason}</p>}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button asChild size="sm" variant="outline"><Link href={`/dashboard/owner/equipment/${item._id}/edit`}>Update</Link></Button>
                    <Button asChild size="sm" variant="ghost"><Link href={`/equipment/${item._id}`}>View Details</Link></Button>
                    <DeleteEquipment item={item} onDone={reload} />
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

"use client";

import { ReceiptText } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import Pagination from "@/components/Pagination";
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
import { BOOKING_STATUS, CLAIM_STATUS, paymentBadge, rentalLength, tableDay, taka, todayKey } from "@/lib/format";
import { imageSrc } from "@/lib/images";
import type { Booking, Paginated } from "@/lib/types";
import { sendJson } from "@/lib/use-api";
import { useApiData } from "@/lib/use-api-data";
import { ChevronHead, ClickHint, CLICKABLE_ROW, openOnRowClick, RowChevron } from "../clickable";
import RentalDetails from "../RentalDetails";
import ActiveRentals from "../RentalTracker";
import { EmptyState, StatusBadge, TableCard } from "../ui";
import ClaimDialog from "./ClaimDialog";
import RentalCode from "./RentalCode";
import ReviewDialog from "./ReviewDialog";
import { downloadCsv, fetchAllPages, SortHead, sortParams, TableSummary, useSort } from "../table-tools";

export default function MyRentals() {
  const [page, setPage] = useState(1);
  const { sort, toggle } = useSort(() => setPage(1));
  const qs = sortParams(sort, new URLSearchParams({ page: String(page), limit: "10" }));
  const { data, error, reload, pending } = useApiData<Paginated<Booking>>(`/bookings/mine?${qs}`);
  const exportCsv = async () => {
    const rows = await fetchAllPages<Booking>(`/bookings/mine?${sortParams(sort, new URLSearchParams())}`, 50);
    downloadCsv(
      `ayojon-my-rentals-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Booking ID", "Equipment", "Owner", "Quantity", "Start", "End", "Amount (BDT)", "Deposit (BDT)", "Payment", "Status", "Booked on"],
      rows.map((b) => [b._id, b.equipment.name, b.owner.name, b.quantity, b.startDate.slice(0, 10), b.endDate.slice(0, 10), b.price.total, b.price.deposit, paymentBadge(b).label, BOOKING_STATUS[b.status].label, b.createdAt.slice(0, 10)]),
    );
  };
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = data?.items.find((b) => b._id === selectedId) ?? null;
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") reload();
    }, 30_000);
    return () => clearInterval(timer);
  }, [reload]);

  const cancel = async (booking: Booking) => {
    try {
      const { message } = await sendJson<{ message: string }>(`/bookings/${booking._id}/cancel`, "POST");
      toast.success(message);
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  if (error) return <p className="rounded-2xl border border-dashed p-8 text-center text-muted-foreground">{error}</p>;
  if (!data) return <Skeleton className="h-96 w-full rounded-2xl" />;
  if (data.items.length === 0) {
    return (
      <EmptyState icon={ReceiptText} title="No rentals yet" text="When you book equipment, your rentals and receipts appear here.">
        <Button asChild>
          <Link href="/equipment">Browse equipment</Link>
        </Button>
      </EmptyState>
    );
  }

  return (
    <div className="space-y-6">
      {page === 1 && (
        <ActiveRentals
          items={data.items}
          viewer="customer"
          onOpen={setSelectedId}
          actions={(booking) => (
            <>
              {(booking.status === "confirmed" || booking.status === "handed_over") && <RentalCode booking={booking} />}
              {booking.claim && <ClaimDialog booking={booking} onDone={reload} />}
            </>
          )}
        />
      )}
      <ClickHint>Click a rental to see its details, live progress and invoice.</ClickHint>
      <TableSummary page={data.page} limit={10} total={data.total} noun="rentals" onExport={exportCsv} />
      {!sort && <p className="-mt-2 text-xs text-muted-foreground">Rentals that need you come first. Click a column to sort by it instead.</p>}
      <TableCard className={pending ? "opacity-60 transition-opacity" : "transition-opacity"}>
        <Table>
          <TableHeader>
            <TableRow>
              <SortHead label="Equipment" column="equipment" sort={sort} onSort={toggle} />
              <SortHead label="Rental start" column="startDate" sort={sort} onSort={toggle} first="desc" />
              <SortHead label="Rental end" column="endDate" sort={sort} onSort={toggle} first="desc" />
              <SortHead label="Booked on" column="createdAt" sort={sort} onSort={toggle} first="desc" />
              <SortHead label="Total amount" column="total" sort={sort} onSort={toggle} first="desc" className="text-right" />
              <TableHead>Payment</TableHead>
              <SortHead label="Booking" column="status" sort={sort} onSort={toggle} />
              <ChevronHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.items.map((booking) => {
              const status = BOOKING_STATUS[booking.status];
              const payment = paymentBadge(booking);
              const canCancel = booking.status === "confirmed" && booking.startDate.slice(0, 10) > todayKey();
              return (
                <TableRow key={booking._id} className={CLICKABLE_ROW} onClick={openOnRowClick(() => setSelectedId(booking._id))}>
                  <TableCell className="min-w-48 max-w-60 whitespace-normal">
                    <div className="flex items-center gap-3">
                      <div className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-muted">
                        <Image src={imageSrc(booking.equipment.image)} alt="" fill sizes="44px" className="object-cover" />
                      </div>
                      <div className="min-w-0">
                        <button type="button" onClick={() => setSelectedId(booking._id)} className="line-clamp-2 text-left font-medium leading-snug hover:underline">
                          {booking.equipment.name}
                        </button>
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">Qty {booking.quantity} · from {booking.owner.name}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">{tableDay(booking.startDate)}</TableCell>
                  <TableCell className="whitespace-nowrap">
                    {tableDay(booking.endDate)}
                    <p className="text-xs text-muted-foreground">{rentalLength(booking)}</p>
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">{tableDay(booking.createdAt)}</TableCell>
                  <TableCell className="text-right font-medium tabular-nums">{taka(booking.price.total)}</TableCell>
                  <TableCell>
                    <StatusBadge tone={payment.tone}>{payment.label}</StatusBadge>
                  </TableCell>
                  <TableCell className="min-w-44 whitespace-normal">
                    <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
                    {booking.overdue && <p className="mt-1 text-xs font-medium text-destructive">Overdue: please return it to the owner</p>}
                    {booking.claim && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        {CLAIM_STATUS[booking.claim.status].label}:{" "}
                        {booking.claim.decision ? `${taka(booking.claim.decision.keep)} kept of ${taka(booking.claim.amount)}` : taka(booking.claim.amount)}
                      </p>
                    )}
                    <div className="mt-2 flex flex-wrap items-center gap-1.5 empty:hidden">
                      {(booking.status === "confirmed" || booking.status === "handed_over") && <RentalCode booking={booking} />}
                      {booking.claim && <ClaimDialog booking={booking} onDone={reload} />}
                      {booking.status === "completed" && !booking.reviewed && <ReviewDialog booking={booking} onDone={reload} />}
                      {booking.status === "completed" && booking.reviewed && <span className="text-xs text-muted-foreground">Reviewed</span>}
                      {canCancel && (
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button size="sm" variant="outline">Cancel</Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Cancel this rental?</AlertDialogTitle>
                              <AlertDialogDescription>
                                The rental refund follows this listing&apos;s cancellation policy. Delivery, setup and your {taka(booking.price.deposit)} deposit are
                                always refunded in full.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Keep rental</AlertDialogCancel>
                              <AlertDialogAction variant="destructive" onClick={() => cancel(booking)}>
                                Cancel rental
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      )}
                    </div>
                  </TableCell>
                  <RowChevron />
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableCard>
      <Pagination page={data.page} pages={data.pages} onChange={setPage} />
      <RentalDetails booking={selected} viewer="customer" onOpenChange={(open) => !open && setSelectedId(null)} />
    </div>
  );
}

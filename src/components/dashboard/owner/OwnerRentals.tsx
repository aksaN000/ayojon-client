"use client";

import { ClipboardList } from "lucide-react";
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
import { BOOKING_STATUS, CLAIM_STATUS, paymentBadge, rentalDates, rentalLength, taka } from "@/lib/format";
import type { Booking, Paginated } from "@/lib/types";
import { sendJson } from "@/lib/use-api";
import { useApiData } from "@/lib/use-api-data";
import { ChevronHead, ClickHint, CLICKABLE_ROW, openOnRowClick, RowChevron } from "../clickable";
import RentalDetails from "../RentalDetails";
import ActiveRentals from "../RentalTracker";
import { EmptyState, StatusBadge, TableCard } from "../ui";
import ConditionDialog from "./ConditionDialog";

export default function OwnerRentals() {
  const [page, setPage] = useState(1);
  const { data, error, reload } = useApiData<Paginated<Booking>>(`/bookings/owner?page=${page}&limit=10`);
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
  if (data.items.length === 0) return <EmptyState icon={ClipboardList} title="No rentals yet" text="Bookings for your equipment appear here once customers pay." />;

  return (
    <div className="space-y-6">
      {page === 1 && (
        <ActiveRentals
          items={data.items}
          viewer="owner"
          onOpen={setSelectedId}
          actions={(booking) => (
            <>
              {booking.status === "confirmed" && <ConditionDialog booking={booking} kind="handover" onDone={reload} />}
              {booking.status === "handed_over" && <ConditionDialog booking={booking} kind="return" onDone={reload} />}
            </>
          )}
        />
      )}
      <ClickHint>Click a rental to see its details, live progress and invoice.</ClickHint>
      <TableCard>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Customer</TableHead>
              <TableHead>Equipment</TableHead>
              <TableHead>Rental duration</TableHead>
              <TableHead className="text-right">Quantity</TableHead>
              <TableHead className="text-right">Booking amount</TableHead>
              <TableHead>Payment</TableHead>
              <TableHead>Booking</TableHead>
              <ChevronHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.items.map((booking) => {
              const status = BOOKING_STATUS[booking.status];
              const payment = paymentBadge(booking);
              return (
                <TableRow key={booking._id} className={CLICKABLE_ROW} onClick={openOnRowClick(() => setSelectedId(booking._id))}>
                  <TableCell className="max-w-36 whitespace-normal 2xl:max-w-48">
                    <p className="font-medium">{booking.customer.name}</p>
                    <p className="text-xs text-muted-foreground">{booking.seed ? "Sample booking" : booking.contactNumber}</p>
                    <p className="truncate text-xs text-muted-foreground" title={booking.deliveryAddress}>
                      {booking.delivery ? "Deliver to " : "Pickup, "}
                      {booking.deliveryAddress}
                    </p>
                  </TableCell>
                  <TableCell className="min-w-40 max-w-52 whitespace-normal">
                    <button type="button" onClick={() => setSelectedId(booking._id)} className="line-clamp-2 text-left font-medium leading-snug hover:underline">{booking.equipment.name}</button>
                    <p className="text-xs text-muted-foreground">{booking.equipment.category}{booking.withService ? " · with service" : ""}</p>
                  </TableCell>
                  <TableCell className="min-w-28 whitespace-normal 2xl:whitespace-nowrap">
                    {rentalDates(booking, { short: true })}
                    <p className="text-xs text-muted-foreground">{rentalLength(booking)}</p>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{booking.quantity}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    <p className="font-medium">{taka(booking.price.total)}</p>
                    <p className="text-xs text-muted-foreground">incl. {taka(booking.price.deposit)} deposit</p>
                  </TableCell>
                  <TableCell><StatusBadge tone={payment.tone}>{payment.label}</StatusBadge></TableCell>
                  <TableCell className="min-w-36 whitespace-normal">
                    <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
                    {booking.overdue && <p className="mt-1 text-xs font-medium text-destructive">Overdue: record the return or wait for an admin</p>}
                    {booking.claim && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        {CLAIM_STATUS[booking.claim.status].label}: {taka(booking.claim.decision ? booking.claim.decision.keep : booking.claim.amount)}
                      </p>
                    )}
                    {["confirmed", "handed_over"].includes(booking.status) && (
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        {booking.status === "confirmed" && (
                          <>
                            <ConditionDialog booking={booking} kind="handover" onDone={reload} />
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive">Cancel</Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Cancel this rental?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    {booking.customer.name} gets a full refund of {taka(booking.price.total)}. Only cancel if you really cannot supply the equipment; the renter has already paid.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Keep rental</AlertDialogCancel>
                                  <AlertDialogAction variant="destructive" onClick={() => cancel(booking)}>Cancel and refund</AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </>
                        )}
                        {booking.status === "handed_over" && <ConditionDialog booking={booking} kind="return" onDone={reload} />}
                      </div>
                    )}
                  </TableCell>
                  <RowChevron />
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableCard>
      <Pagination page={data.page} pages={data.pages} onChange={setPage} />
      <RentalDetails booking={selected} viewer="owner" onOpenChange={(open) => !open && setSelectedId(null)} />
    </div>
  );
}

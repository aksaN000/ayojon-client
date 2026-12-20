"use client";

import { Search } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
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
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BOOKING_STATUS, paymentBadge, rentalDates, rentalLength, taka } from "@/lib/format";
import type { Booking, BookingStatus, Paginated } from "@/lib/types";
import { sendJson } from "@/lib/use-api";
import { useApiData } from "@/lib/use-api-data";
import { ChevronHead, ClickHint, CLICKABLE_ROW, openOnRowClick, RowChevron } from "../clickable";
import RentalDetails from "../RentalDetails";
import { downloadCsv, fetchAllPages, SortHead, sortParams, TableSummary, useSort } from "../table-tools";
import { StatusBadge, TableCard } from "../ui";

const FILTERS: BookingStatus[] = ["confirmed", "handed_over", "completed", "cancelled"];

export default function AllRentals() {
  const [page, setPage] = useState(1);
  const { sort, toggle } = useSort(() => setPage(1));
  const fromUrl = useSearchParams().get("status");
  const [status, setStatus] = useState(fromUrl && FILTERS.includes(fromUrl as BookingStatus) ? fromUrl : "all");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const qs = new URLSearchParams({ page: String(page), limit: "15" });
  if (status !== "all") qs.set("status", status);
  if (query) qs.set("search", query);
  sortParams(sort, qs);
  const { data, error, reload, pending } = useApiData<Paginated<Booking>>(`/admin/rentals?${qs}`);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = data?.items.find((b) => b._id === selectedId) ?? null;

  const cancel = async (booking: Booking) => {
    try {
      const { message } = await sendJson<{ message: string }>(`/bookings/${booking._id}/cancel`, "POST", {});
      toast.success(message);
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const exportCsv = async () => {
    const filters = new URLSearchParams(qs);
    filters.delete("page");
    filters.delete("limit");
    const rows = await fetchAllPages<Booking>(`/admin/rentals?${filters}`, 100);
    downloadCsv(
      `ayojon-rentals-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Booking ID", "Customer", "Customer email", "Owner", "Equipment", "Quantity", "Start", "End", "Amount (BDT)", "Payment", "Status", "Booked on"],
      rows.map((b) => [b._id, b.customer.name, b.customer.email, b.owner.name, b.equipment.name, b.quantity, b.startDate.slice(0, 10), b.endDate.slice(0, 10), b.price.total, paymentBadge(b).label, BOOKING_STATUS[b.status].label, b.createdAt.slice(0, 10)]),
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row">
        <form className="relative flex-1" onSubmit={(e) => { e.preventDefault(); setPage(1); setQuery(search.trim()); }}>
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search equipment, customer or owner" className="h-10 pl-9" aria-label="Search rentals" />
        </form>
        <Select value={status} onValueChange={(v) => { setPage(1); setStatus(v); }}>
          <SelectTrigger className="w-full data-[size=default]:h-10 sm:w-52" aria-label="Filter by status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {FILTERS.map((s) => <SelectItem key={s} value={s}>{BOOKING_STATUS[s].label}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {error ? (
        <p className="rounded-2xl border border-dashed p-8 text-center text-muted-foreground">{error}</p>
      ) : !data ? (
        <Skeleton className="h-96 w-full rounded-2xl" />
      ) : (
        <>
          <ClickHint>Click a rental to see its details, progress and invoice.</ClickHint>
          <TableSummary page={data.page} limit={15} total={data.total} noun="rentals" onExport={exportCsv} />
          <TableCard className={pending ? "opacity-60 transition-opacity" : "transition-opacity"}>
            <Table>
              <TableHeader>
                <TableRow>
                  <SortHead label="Customer" column="customer" sort={sort} onSort={toggle} />
                  <SortHead label="Owner" column="owner" sort={sort} onSort={toggle} />
                  <SortHead label="Equipment" column="equipment" sort={sort} onSort={toggle} />
                  <SortHead label="Rental duration" column="startDate" sort={sort} onSort={toggle} first="desc" />
                  <SortHead label="Amount" column="total" sort={sort} onSort={toggle} first="desc" className="text-right" />
                  <TableHead>Payment</TableHead>
                  <SortHead label="Booking" column="status" sort={sort} onSort={toggle} />
                  <ChevronHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.items.map((b) => (
                  <TableRow key={b._id} className={CLICKABLE_ROW} onClick={openOnRowClick(() => setSelectedId(b._id))}>
                    <TableCell className="max-w-36 2xl:max-w-48">
                      <p className="truncate font-medium">{b.customer.name}</p>
                      <p className="truncate text-xs text-muted-foreground" title={b.customer.email}>{b.customer.email}</p>
                    </TableCell>
                    <TableCell className="max-w-36 2xl:max-w-48">
                      <p className="truncate font-medium">{b.owner.name}</p>
                      <p className="truncate text-xs text-muted-foreground" title={b.owner.email}>{b.owner.email}</p>
                    </TableCell>
                    <TableCell className="min-w-40 max-w-52 whitespace-normal">
                      <button type="button" onClick={() => setSelectedId(b._id)} className="line-clamp-2 text-left font-medium leading-snug hover:underline">{b.equipment.name}</button>
                      <p className="text-xs text-muted-foreground">Qty {b.quantity}</p>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {rentalDates(b, { short: true })}
                      <p className="text-xs text-muted-foreground">{rentalLength(b)}</p>
                    </TableCell>
                    <TableCell className="text-right font-medium tabular-nums">{taka(b.price.total)}</TableCell>
                    <TableCell><StatusBadge tone={paymentBadge(b).tone}>{paymentBadge(b).label}</StatusBadge></TableCell>
                    <TableCell>
                      <StatusBadge tone={BOOKING_STATUS[b.status].tone}>{BOOKING_STATUS[b.status].label}</StatusBadge>
                      {b.status === "confirmed" && (
                        <div className="mt-2">
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button size="sm" variant="outline">Cancel</Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Cancel this rental for both sides?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  {b.customer.name} gets a full refund of {taka(b.price.total)} and {b.owner.name}&apos;s stock is released. Use this for
                                  disputes or when an owner cannot supply the equipment.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Keep rental</AlertDialogCancel>
                                <AlertDialogAction variant="destructive" onClick={() => cancel(b)}>
                                  Cancel and refund
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      )}
                    </TableCell>
                    <RowChevron />
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableCard>
          <Pagination page={data.page} pages={data.pages} onChange={setPage} />
          <RentalDetails booking={selected} viewer="admin" onOpenChange={(open) => !open && setSelectedId(null)} />
        </>
      )}
    </div>
  );
}

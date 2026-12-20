"use client";

import { Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import Pagination from "@/components/Pagination";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { isBuiltInCategory } from "@/lib/categories";
import { perUnit, taka } from "@/lib/format";
import { imageSrc } from "@/lib/images";
import type { Equipment, Paginated } from "@/lib/types";
import { sendJson } from "@/lib/use-api";
import { useApiData } from "@/lib/use-api-data";
import { ChevronHead, ClickHint, CLICKABLE_ROW, openOnRowClick, RowChevron } from "../clickable";
import { DeleteEquipment, EQUIPMENT_STATUS } from "../owner/MyEquipment";
import { StatusBadge, TableCard } from "../ui";
import { downloadCsv, fetchAllPages, SortHead, sortParams, TableSummary, useSort } from "../table-tools";

function RejectDialog({ item, onDone }: { item: Equipment; onDone: () => void }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const submit = async () => {
    if (reason.trim().length < 5) return toast.error("Please give a reason the owner can act on");
    try {
      const { message } = await sendJson<{ message: string }>(`/admin/equipment/${item._id}/status`, "PATCH", { status: "rejected", reason });
      toast.success(message);
      setOpen(false);
      onDone();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive">Reject</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reject {item.name}?</DialogTitle>
          <DialogDescription>The owner sees this reason and can fix the listing and resubmit it.</DialogDescription>
        </DialogHeader>
        <Textarea aria-label="Reason for rejecting" value={reason} onChange={(e) => setReason(e.target.value)} rows={3} placeholder="e.g. The photo does not show the actual equipment" />
        <DialogFooter>
          <Button variant="destructive" onClick={submit}>Reject listing</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function AllEquipment() {
  const router = useRouter();
  const params = useSearchParams();
  const status = ["pending", "approved", "rejected"].find((s) => s === params.get("status")) ?? "all";
  const [page, setPage] = useState(1);
  const { sort, toggle } = useSort(() => setPage(1));
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const qs = new URLSearchParams({ page: String(page), limit: "12" });
  if (status !== "all") qs.set("status", status);
  if (query) qs.set("search", query);
  sortParams(sort, qs);
  const { data, error, reload, pending } = useApiData<Paginated<Equipment>>(`/admin/equipment?${qs}`);

  const exportCsv = async () => {
    const filters = new URLSearchParams(qs);
    filters.delete("page");
    filters.delete("limit");
    const rows = await fetchAllPages<Equipment>(`/admin/equipment?${filters}`, 100);
    downloadCsv(
      `ayojon-equipment-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Equipment", "Category", "Owner", "Area", "District", "Price (BDT)", "Per", "Quantity", "Status", "Listed on"],
      rows.map((e) => [e.name, e.category, e.owner.name, e.location.area, e.location.district, e.rentalPrice, e.rentalType, e.totalQuantity, e.status, e.createdAt.slice(0, 10)]),
    );
  };

  const setStatus = async (item: Equipment, next: "approved" | "pending") => {
    try {
      const { message } = await sendJson<{ message: string }>(`/admin/equipment/${item._id}/status`, "PATCH", { status: next });
      toast.success(message);
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Tabs value={status} onValueChange={(v) => { setPage(1); router.replace(v === "all" ? "/dashboard/admin/equipment" : `/dashboard/admin/equipment?status=${v}`, { scroll: false }); }}>
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="pending">Pending</TabsTrigger>
            <TabsTrigger value="approved">Approved</TabsTrigger>
            <TabsTrigger value="rejected">Rejected</TabsTrigger>
          </TabsList>
        </Tabs>
        <form className="relative lg:w-80" onSubmit={(e) => { e.preventDefault(); setPage(1); setQuery(search.trim()); }}>
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, owner or area" className="h-10 pl-9" aria-label="Search equipment" />
        </form>
      </div>

      {error ? (
        <p className="rounded-2xl border border-dashed p-8 text-center text-muted-foreground">{error}</p>
      ) : !data ? (
        <Skeleton className="h-96 w-full rounded-2xl" />
      ) : data.items.length === 0 ? (
        <p className="rounded-2xl border border-dashed p-10 text-center text-muted-foreground">No equipment here.</p>
      ) : (
        <>
          <ClickHint>Click a listing to open its page.</ClickHint>
          <TableSummary page={data.page} limit={12} total={data.total} noun="listings" onExport={exportCsv} />
          <TableCard className={pending ? "opacity-60 transition-opacity" : "transition-opacity"}>
            <Table>
              <TableHeader>
                <TableRow>
                  <SortHead label="Equipment" column="name" sort={sort} onSort={toggle} />
                  <SortHead label="Owner" column="owner" sort={sort} onSort={toggle} />
                  <SortHead label="Price" column="price" sort={sort} onSort={toggle} first="desc" className="text-right" />
                  <SortHead label="Quantity" column="quantity" sort={sort} onSort={toggle} first="desc" className="text-right" />
                  <SortHead label="Status" column="status" sort={sort} onSort={toggle} />
                  <TableHead className="text-right">Actions</TableHead>
                  <ChevronHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.items.map((item) => (
                  <TableRow key={item._id} className={CLICKABLE_ROW} onClick={openOnRowClick(() => router.push(`/equipment/${item._id}`))}>
                    <TableCell className="min-w-56 max-w-72 whitespace-normal">
                      <div className="flex items-center gap-3">
                        <div className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-muted">
                          <Image src={imageSrc(item.image)} alt="" fill sizes="44px" className="object-cover" />
                        </div>
                        <div className="min-w-0">
                          <Link href={`/equipment/${item._id}`} className="line-clamp-2 font-medium leading-snug hover:underline">{item.name}</Link>
                          <p className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                            {item.category}
                            {item.status === "pending" && !isBuiltInCategory(item.category) && (
                              <span className="rounded-full bg-turmeric/25 px-1.5 py-px font-medium text-foreground">New category</span>
                            )}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {item.owner.name}
                      {item.owner.verified && <span className="ml-1 text-xs text-success">Verified</span>}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-right">{taka(item.rentalPrice)} <span className="text-xs text-muted-foreground">{perUnit(item.rentalType)}</span></TableCell>
                    <TableCell className="text-right tabular-nums">{item.totalQuantity}</TableCell>
                    <TableCell><StatusBadge tone={EQUIPMENT_STATUS[item.status].tone}>{EQUIPMENT_STATUS[item.status].label}</StatusBadge></TableCell>
                    <TableCell className="text-right">
                      <div className="flex flex-wrap justify-end gap-1">
                        {item.status !== "approved" && <Button size="sm" onClick={() => setStatus(item, "approved")}>Approve</Button>}
                        {item.status !== "rejected" && <RejectDialog item={item} onDone={reload} />}
                        <Button asChild size="sm" variant="outline"><Link href={`/dashboard/admin/equipment/${item._id}/edit`}>Update</Link></Button>
                        <DeleteEquipment item={item} onDone={reload} />
                      </div>
                    </TableCell>
                    <RowChevron />
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableCard>
          <Pagination page={data.page} pages={data.pages} onChange={setPage} />
        </>
      )}
    </div>
  );
}

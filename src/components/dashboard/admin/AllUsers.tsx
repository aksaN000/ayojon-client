"use client";

import { Search } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import Pagination from "@/components/Pagination";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useSession } from "@/lib/auth-client";
import { formatDay } from "@/lib/format";
import type { Paginated, Role } from "@/lib/types";
import { sendJson } from "@/lib/use-api";
import { useApiData } from "@/lib/use-api-data";
import { initials } from "@/lib/utils";
import { ChevronHead, ClickHint, CLICKABLE_ROW, openOnRowClick, RowChevron } from "../clickable";
import { StatusBadge, TableCard } from "../ui";
import UserDetails from "./UserDetails";
import { downloadCsv, fetchAllPages, SortHead, sortParams, TableSummary, useSort } from "../table-tools";

type AdminUser = {
  _id: string;
  name: string;
  email: string;
  image: string | null;
  role: Role;
  disabled?: boolean;
  ownerVerification?: { status: string };
  createdAt: string;
};

const ROLES: { value: Role; label: string }[] = [
  { value: "customer", label: "Customer" },
  { value: "owner", label: "Owner" },
  { value: "admin", label: "Admin" },
];

export default function AllUsers() {
  const { data: session } = useSession();
  const [page, setPage] = useState(1);
  const { sort, toggle } = useSort(() => setPage(1));
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("all");
  const params = new URLSearchParams({ page: String(page), limit: "15" });
  if (query) params.set("search", query);
  if (role !== "all") params.set("role", role);
  sortParams(sort, params);
  const { data, error, reload, pending } = useApiData<Paginated<AdminUser>>(`/admin/users?${params}`);
  const [openId, setOpenId] = useState<string | null>(null);

  const exportCsv = async () => {
    const filters = new URLSearchParams(params);
    filters.delete("page");
    filters.delete("limit");
    const rows = await fetchAllPages<AdminUser>(`/admin/users?${filters}`, 100);
    downloadCsv(
      `ayojon-people-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Name", "Email", "Role", "Owner verification", "Status", "Registered"],
      rows.map((u) => [u.name, u.email, u.role, u.role === "owner" ? (u.ownerVerification?.status ?? "none") : "", u.disabled ? "Suspended" : "Active", u.createdAt.slice(0, 10)]),
    );
  };

  const act = async (path: string, body: unknown) => {
    try {
      const { message } = await sendJson<{ message: string }>(path, "PATCH", body);
      toast.success(message);
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row">
        <form
          className="relative flex-1"
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            setQuery(search.trim());
          }}
        >
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or email" className="h-10 pl-9" aria-label="Search users" />
        </form>
        <Select value={role} onValueChange={(v) => { setPage(1); setRole(v); }}>
          <SelectTrigger className="w-full data-[size=default]:h-10 sm:w-48" aria-label="Filter by role">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All roles</SelectItem>
            {ROLES.map((r) => <SelectItem key={r.value} value={r.value}>{r.label}s</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {error ? (
        <p className="rounded-2xl border border-dashed p-8 text-center text-muted-foreground">{error}</p>
      ) : !data ? (
        <Skeleton className="h-96 w-full rounded-2xl" />
      ) : (
        <>
          <ClickHint>Click a user to see their account, listings and rental history.</ClickHint>
          <TableSummary page={data.page} limit={15} total={data.total} noun="people" onExport={exportCsv} />
          <TableCard className={pending ? "opacity-60 transition-opacity" : "transition-opacity"}>
            <Table>
              <TableHeader>
                <TableRow>
                  <SortHead label="Name" column="name" sort={sort} onSort={toggle} />
                  <SortHead label="Email" column="email" sort={sort} onSort={toggle} />
                  <SortHead label="Role" column="role" sort={sort} onSort={toggle} />
                  <SortHead label="Registered" column="createdAt" sort={sort} onSort={toggle} first="desc" />
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Manage</TableHead>
                  <ChevronHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.items.map((user) => {
                  const self = session?.user.id === user._id;
                  return (
                    <TableRow key={user._id} className={user.disabled ? `${CLICKABLE_ROW} opacity-60` : CLICKABLE_ROW} onClick={openOnRowClick(() => setOpenId(user._id))}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="size-9">
                            {user.image && <AvatarImage src={user.image} alt="" />}
                            <AvatarFallback className="bg-secondary text-xs font-semibold">{initials(user.name)}</AvatarFallback>
                          </Avatar>
                          <button type="button" onClick={() => setOpenId(user._id)} className="text-left font-medium hover:underline">
                            {user.name}
                            {self && <span className="ml-1 text-xs text-muted-foreground">(you)</span>}
                          </button>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{user.email}</TableCell>
                      <TableCell>
                        <Select value={user.role} disabled={self} onValueChange={(next) => act(`/admin/users/${user._id}/role`, { role: next })}>
                          <SelectTrigger size="sm" className="w-32" aria-label={`Role for ${user.name}`}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {ROLES.map((r) => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-muted-foreground">{formatDay(user.createdAt)}</TableCell>
                      <TableCell>
                        {user.disabled ? <StatusBadge tone="danger">Suspended</StatusBadge> : <StatusBadge tone="success">Active</StatusBadge>}
                        {user.ownerVerification?.status === "verified" && <span className="ml-1 text-xs text-success">Verified</span>}
                      </TableCell>
                      <TableCell className="text-right">
                        {!self && (
                          <Button size="sm" variant={user.disabled ? "outline" : "ghost"} className={user.disabled ? undefined : "text-destructive hover:text-destructive"} onClick={() => act(`/admin/users/${user._id}/status`, { disabled: !user.disabled })}>
                            {user.disabled ? "Reactivate" : "Suspend"}
                          </Button>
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
          <UserDetails userId={openId} onOpenChange={(open) => !open && setOpenId(null)} />
        </>
      )}
    </div>
  );
}

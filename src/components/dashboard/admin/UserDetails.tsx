"use client";

import { ArrowUpRight, CalendarDays, Mail, MapPin, Phone } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { BOOKING_STATUS, formatDay, perUnit, taka } from "@/lib/format";
import { imageSrc } from "@/lib/images";
import type { BookingStatus, EquipmentStatus, RentalType, Role } from "@/lib/types";
import { useApiData } from "@/lib/use-api-data";
import { initials } from "@/lib/utils";
import { EQUIPMENT_STATUS } from "../owner/MyEquipment";
import { StatusBadge } from "../ui";

type RentalSummary = {
  _id: string;
  equipment: { id: string; name: string; image: string };
  with: string;
  startDate: string;
  endDate: string;
  status: BookingStatus;
  total: number;
};

type UserDetail = {
  user: {
    _id: string;
    name: string;
    email: string;
    image: string | null;
    role: Role;
    phone?: string | null;
    address?: string | null;
    disabled?: boolean;
    verification: "none" | "pending" | "verified" | "rejected";
    createdAt: string;
  };
  renter: { rentals: number; spent: number; recent: RentalSummary[] };
  owner: {
    listings: number;
    rentals: number;
    earned: number;
    completed: number;
    recentListings: { _id: string; name: string; image: string; status: EquipmentStatus; rentalPrice: number; rentalType: RentalType; category: string }[];
    recent: RentalSummary[];
  };
};

const ROLE_LABEL: Record<Role, string> = { customer: "Customer", owner: "Equipment owner", admin: "Administrator" };
const VERIFICATION: Record<UserDetail["user"]["verification"], { label: string; tone: "success" | "warning" | "danger" | "muted" }> = {
  verified: { label: "Verified owner", tone: "success" },
  pending: { label: "Documents waiting for review", tone: "warning" },
  rejected: { label: "Verification rejected", tone: "danger" },
  none: { label: "Not verified yet", tone: "muted" },
};

export default function UserDetails({ userId, onOpenChange }: { userId: string | null; onOpenChange: (open: boolean) => void }) {
  return (
    <Sheet open={Boolean(userId)} onOpenChange={onOpenChange}>
      <SheetContent className="gap-0 overflow-y-auto p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-lg [&>button:last-child]:bg-background/80 [&>button:last-child]:backdrop-blur">
        {userId && <Details key={userId} userId={userId} />}
      </SheetContent>
    </Sheet>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border p-3">
      <p className="font-heading text-lg font-bold tabular-nums">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

function spanOf(r: RentalSummary) {
  const start = formatDay(r.startDate, { year: undefined });
  return r.startDate.slice(0, 10) === r.endDate.slice(0, 10) ? start : `${start} to ${formatDay(r.endDate, { year: undefined })}`;
}

function RentalList({ items, withLabel }: { items: RentalSummary[]; withLabel: string }) {
  if (items.length === 0) return <p className="rounded-xl border border-dashed p-4 text-muted-foreground">No rentals yet.</p>;
  return (
    <ul className="divide-y rounded-xl border">
      {items.map((r) => (
        <li key={r._id} className="flex items-center gap-3 p-3">
          <div className="relative size-10 shrink-0 overflow-hidden rounded-lg bg-muted">
            <Image src={imageSrc(r.equipment.image)} alt="" fill sizes="40px" className="object-cover" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">{r.equipment.name}</p>
            <p className="truncate text-xs text-muted-foreground">
              {spanOf(r)} · {withLabel} {r.with}
            </p>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-sm font-medium tabular-nums">{taka(r.total)}</p>
            <StatusBadge tone={BOOKING_STATUS[r.status].tone}>{BOOKING_STATUS[r.status].label}</StatusBadge>
          </div>
        </li>
      ))}
    </ul>
  );
}

function Details({ userId }: { userId: string }) {
  const { data, error } = useApiData<UserDetail>(`/admin/users/${userId}`);

  if (error) return <p className="m-6 rounded-xl border border-dashed p-6 text-center text-muted-foreground">{error}</p>;
  if (!data) {
    return (
      <div className="space-y-4 p-6">
        <SheetTitle className="sr-only">Loading user</SheetTitle>
        <Skeleton className="h-20 w-full rounded-xl" />
        <Skeleton className="h-24 w-full rounded-xl" />
        <Skeleton className="h-48 w-full rounded-xl" />
      </div>
    );
  }

  const { user, renter, owner } = data;
  const isOwner = user.role === "owner" || owner.listings > 0;
  const verification = VERIFICATION[user.verification];

  return (
    <>
      <SheetHeader className="flex-row items-center gap-4 border-b px-6 py-6">
        <Avatar className="size-16">
          {user.image && <AvatarImage src={user.image} alt="" />}
          <AvatarFallback className="bg-secondary text-lg font-semibold">{initials(user.name)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 space-y-1.5">
          <SheetTitle className="truncate text-xl font-bold">{user.name}</SheetTitle>
          <SheetDescription className="sr-only">Account details</SheetDescription>
          <div className="flex flex-wrap gap-1.5">
            <StatusBadge tone="info">{ROLE_LABEL[user.role]}</StatusBadge>
            {user.disabled ? <StatusBadge tone="danger">Suspended</StatusBadge> : <StatusBadge tone="success">Active</StatusBadge>}
            {user.role === "owner" && <StatusBadge tone={verification.tone}>{verification.label}</StatusBadge>}
          </div>
        </div>
      </SheetHeader>

      <div className="space-y-7 px-6 pb-8 pt-6 text-sm">
        <div className="space-y-2.5">
          <p className="flex items-center gap-2.5">
            <Mail className="size-4 shrink-0 text-muted-foreground" /> <span className="truncate">{user.email}</span>
          </p>
          {user.phone && (
            <p className="flex items-center gap-2.5">
              <Phone className="size-4 shrink-0 text-muted-foreground" /> {user.phone}
            </p>
          )}
          {user.address && (
            <p className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" /> {user.address}
            </p>
          )}
          <p className="flex items-center gap-2.5">
            <CalendarDays className="size-4 shrink-0 text-muted-foreground" /> Joined {formatDay(user.createdAt)}
          </p>
        </div>

        {isOwner && (
          <section className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">As an owner</h3>
            <div className="grid grid-cols-3 gap-2">
              <Stat label="Listings" value={String(owner.listings)} />
              <Stat label="Rentals" value={String(owner.rentals)} />
              <Stat label="Earned" value={taka(owner.earned)} />
            </div>
            {owner.listings > 6 && <p className="text-xs text-muted-foreground">Latest 6 of {owner.listings} listings</p>}
            {owner.recentListings.length > 0 && (
              <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {owner.recentListings.slice(0, 6).map((item) => (
                  <li key={item._id}>
                    <Link href={`/equipment/${item._id}`} className="group flex h-full flex-col overflow-hidden rounded-xl border transition hover:border-turmeric/60">
                      <div className="relative aspect-[4/3] bg-muted">
                        <Image src={imageSrc(item.image)} alt="" fill sizes="220px" className="object-cover" />
                        <span className="absolute left-1.5 top-1.5 rounded-full bg-background/90 backdrop-blur">
                          <StatusBadge tone={EQUIPMENT_STATUS[item.status].tone}>{EQUIPMENT_STATUS[item.status].label}</StatusBadge>
                        </span>
                      </div>
                      <div className="p-2">
                        <p className="line-clamp-1 text-[13px] font-medium group-hover:underline">{item.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {taka(item.rentalPrice)} {perUnit(item.rentalType)}
                        </p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <RentalList items={owner.recent} withLabel="rented by" />
          </section>
        )}

        {(!isOwner || renter.rentals > 0) && (
          <section className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">As a renter</h3>
            <div className="grid grid-cols-2 gap-2">
              <Stat label="Rentals" value={String(renter.rentals)} />
              <Stat label="Spent, excluding deposits" value={taka(renter.spent)} />
            </div>
            <RentalList items={renter.recent} withLabel="from" />
          </section>
        )}

        <Link href={`/dashboard/admin/rentals`} className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
          Search all rentals <ArrowUpRight className="size-3.5" />
        </Link>
      </div>
    </>
  );
}

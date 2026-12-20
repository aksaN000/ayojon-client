"use client";

import { ClipboardList, Heart, LayoutDashboard, LogOut, Package, PackagePlus, ReceiptText, Scale, UserRound, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Role } from "@/lib/types";
import { initials } from "@/lib/utils";

type User = { name: string; email: string; image?: string | null; role?: Role };

const ROLE_LABEL: Record<Role, string> = { customer: "Renter", owner: "Owner", admin: "Admin" };

const LINKS: Record<Role, { href: string; label: string; icon: LucideIcon }[]> = {
  customer: [
    { href: "/dashboard/rentals", label: "My rentals", icon: ReceiptText },
    { href: "/dashboard/favorites", label: "Favorites", icon: Heart },
  ],
  owner: [
    { href: "/dashboard/owner/equipment", label: "My equipment", icon: Package },
    { href: "/dashboard/owner/equipment/new", label: "Add equipment", icon: PackagePlus },
    { href: "/dashboard/owner/rentals", label: "Equipment rentals", icon: ClipboardList },
  ],
  admin: [
    { href: "/dashboard/admin/equipment", label: "All equipment", icon: Package },
    { href: "/dashboard/admin/disputes", label: "Disputes", icon: Scale },
  ],
};

export function UserAvatar({ user, className }: { user: { name: string; image?: string | null }; className?: string }) {
  return (
    <Avatar className={className}>
      {user.image && <AvatarImage src={user.image} alt="" />}
      <AvatarFallback className="bg-secondary text-sm font-semibold">{initials(user.name)}</AvatarFallback>
    </Avatar>
  );
}

export default function AccountMenu({ user, onLogout }: { user: User; onLogout: () => void }) {
  const role = user.role ?? "customer";
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="rounded-full outline-none ring-offset-2 ring-offset-background focus-visible:ring-2 focus-visible:ring-ring"
        aria-label="Open account menu"
      >
        <UserAvatar user={user} className="size-9 ring-2 ring-turmeric/60 ring-offset-2 ring-offset-background" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        <DropdownMenuLabel className="flex items-center gap-3 py-2 font-normal text-foreground">
          <UserAvatar user={user} className="size-10" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold">{user.name}</span>
            <span className="block truncate text-xs text-muted-foreground">{user.email}</span>
            <span className="mt-1.5 inline-block rounded-full bg-turmeric/15 px-2 py-0.5 text-[0.7rem] font-semibold text-amber-700 dark:text-turmeric">
              {ROLE_LABEL[role]}
            </span>
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem asChild>
            <Link href="/dashboard">
              <LayoutDashboard /> Dashboard
            </Link>
          </DropdownMenuItem>
          {LINKS[role].map(({ href, label, icon: Icon }) => (
            <DropdownMenuItem key={href} asChild>
              <Link href={href}>
                <Icon /> {label}
              </Link>
            </DropdownMenuItem>
          ))}
          <DropdownMenuItem asChild>
            <Link href="/dashboard/profile">
              <UserRound /> Profile
            </Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={onLogout}>
          <LogOut /> Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

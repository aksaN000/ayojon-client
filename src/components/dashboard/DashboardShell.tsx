"use client";

import {
  BadgeCheck,
  ChartColumn,
  ClipboardList,
  Heart,
  Package,
  PackagePlus,
  ReceiptText,
  Search,
  Scale,
  ShieldCheck,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import type { Role } from "@/lib/types";
import { useApiData } from "@/lib/use-api-data";
import { initials } from "@/lib/utils";
import CommandPalette from "./CommandPalette";

type NavItem = { href: string; label: string; icon: LucideIcon; description: string };
export type NavGroup = { label: string; items: NavItem[] };

const NAV: Record<Role, { title: string; groups: NavGroup[] }> = {
  customer: {
    title: "Customer",
    groups: [
      { label: "Overview", items: [{ href: "/dashboard/overview", label: "Overview", icon: ChartColumn, description: "What needs doing, spending and recent bookings." }] },
      {
        label: "Renting",
        items: [
          { href: "/dashboard/rentals", label: "My Rentals", icon: ReceiptText, description: "Every booking, with codes, payments and claims." },
          { href: "/dashboard/favorites", label: "Favorites", icon: Heart, description: "Equipment you saved for later." },
        ],
      },
      { label: "Account", items: [{ href: "/dashboard/profile", label: "Profile", icon: UserRound, description: "Your name, photo and contact details." }] },
    ],
  },
  owner: {
    title: "Owner",
    groups: [
      { label: "Overview", items: [{ href: "/dashboard/owner", label: "Overview", icon: ChartColumn, description: "Earnings, bookings and what needs doing." }] },
      {
        label: "Equipment",
        items: [
          { href: "/dashboard/owner/equipment", label: "My Equipment", icon: Package, description: "Everything you listed, with stock and review status." },
          { href: "/dashboard/owner/equipment/new", label: "Add Equipment", icon: PackagePlus, description: "List a new item for rent." },
        ],
      },
      { label: "Rentals", items: [{ href: "/dashboard/owner/rentals", label: "My Equipment Rental", icon: ClipboardList, description: "Bookings of your gear, handovers, returns and claims." }] },
      { label: "Account", items: [{ href: "/dashboard/profile", label: "My Profile", icon: UserRound, description: "Your details and the verified owner badge." }] },
    ],
  },
  admin: {
    title: "Admin",
    groups: [
      { label: "Overview", items: [{ href: "/dashboard/admin", label: "Overview", icon: ChartColumn, description: "Platform numbers, demo or live, and what needs doing." }] },
      {
        label: "People",
        items: [
          { href: "/dashboard/admin/users", label: "All Users", icon: Users, description: "Search accounts, change roles, suspend." },
          { href: "/dashboard/admin/verifications", label: "Owner Verification", icon: ShieldCheck, description: "Check documents and give the verified badge." },
        ],
      },
      {
        label: "Marketplace",
        items: [
          { href: "/dashboard/admin/equipment", label: "All Equipment", icon: Package, description: "Approve, reject, edit or remove listings." },
          { href: "/dashboard/admin/rentals", label: "All Rentals", icon: ReceiptText, description: "Every booking on the platform." },
          { href: "/dashboard/admin/disputes", label: "Disputes", icon: Scale, description: "Disputed damage claims and overdue returns." },
        ],
      },
      { label: "Account", items: [{ href: "/dashboard/profile", label: "My Profile", icon: UserRound, description: "Your details." }] },
    ],
  },
};

const ROLE_LABEL: Record<Role, string> = { customer: "Customer", owner: "Equipment owner", admin: "Administrator" };

export default function DashboardShell({
  role,
  user,
  children,
}: {
  role: Role;
  user: { name: string; email: string; image?: string | null };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const nav = NAV[role];
  const items = nav.groups.flatMap((group) => group.items);
  const current = items
    .map((item) => item.href)
    .filter((href) => pathname === href || pathname.startsWith(`${href}/`))
    .sort((a, b) => b.length - a.length)[0];
  const [paletteOpen, setPaletteOpen] = useState(false);
  const { data: insights } = useApiData<{ attention: { count: number; href: string }[] }>(`/insights?range=7d&at=${encodeURIComponent(pathname)}`);
  const badges = new Map<string, number>();
  for (const item of insights?.attention ?? []) {
    const href = item.href.split("?")[0];
    badges.set(href, (badges.get(href) ?? 0) + item.count);
  }

  return (
    <SidebarProvider className="min-h-[calc(100svh-4rem)] [--sidebar-width:15rem]! 2xl:[--sidebar-width:16rem]!">
      <Sidebar className="top-16 !h-[calc(100svh-4rem)]">
        <SidebarContent>
          <div className="px-3 pt-3">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="flex w-full items-center gap-2 rounded-lg border bg-background px-3 py-2 text-sm text-muted-foreground transition hover:text-foreground"
            >
              <Search className="size-4" /> Jump to...
              <kbd className="ml-auto rounded border px-1.5 text-[11px]">Ctrl K</kbd>
            </button>
          </div>
          {nav.groups.map((group) => (
            <SidebarGroup key={group.label}>
              <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {group.items.map(({ href, label, icon: Icon }) => {
                    const badge = badges.get(href) ?? 0;
                    return (
                      <SidebarMenuItem key={href}>
                        <SidebarMenuButton asChild isActive={href === current} tooltip={label}>
                          <Link href={href}>
                            <Icon /> <span>{label}</span>
                          </Link>
                        </SidebarMenuButton>
                        {badge > 0 && <SidebarMenuBadge className="rounded-full bg-turmeric text-turmeric-foreground" aria-label={`${badge} waiting`}>{badge}</SidebarMenuBadge>}
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
        </SidebarContent>
        <SidebarFooter>
          <Link href="/dashboard/profile" className="flex items-center gap-3 rounded-xl border bg-card p-3 transition hover:border-primary/40">
            <Avatar className="size-10">
              {user.image && <AvatarImage src={user.image} alt={user.name} />}
              <AvatarFallback className="bg-secondary font-semibold">{initials(user.name)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{user.name}</p>
              <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                {role !== "customer" && <BadgeCheck className="size-3 text-primary" />} {ROLE_LABEL[role]}
              </p>
            </div>
          </Link>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className="min-w-0 bg-background">
        <div className="flex items-center gap-2 border-b px-4 py-2 md:hidden">
          <SidebarTrigger />
          <span className="text-sm font-medium">{nav.title} menu</span>
        </div>
        <div className="w-full px-4 py-8 sm:px-6 xl:px-8 2xl:px-10">{children}</div>
        <CommandPalette groups={nav.groups} open={paletteOpen} onOpenChange={setPaletteOpen} />
      </SidebarInset>
    </SidebarProvider>
  );
}

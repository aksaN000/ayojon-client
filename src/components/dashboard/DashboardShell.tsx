"use client";

import {
  BadgeCheck,
  ChartColumn,
  ClipboardList,
  Heart,
  Package,
  PackagePlus,
  ReceiptText,
  Scale,
  ShieldCheck,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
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
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import type { Role } from "@/lib/types";
import { initials } from "@/lib/utils";

type NavItem = { href: string; label: string; icon: LucideIcon };

const NAV: Record<Role, { title: string; items: NavItem[] }> = {
  customer: {
    title: "Customer",
    items: [
      { href: "/dashboard/rentals", label: "My Rentals", icon: ReceiptText },
      { href: "/dashboard/favorites", label: "Favorites", icon: Heart },
      { href: "/dashboard/profile", label: "Profile", icon: UserRound },
    ],
  },
  owner: {
    title: "Owner",
    items: [
      { href: "/dashboard/owner", label: "Overview", icon: ChartColumn },
      { href: "/dashboard/owner/equipment/new", label: "Add Equipment", icon: PackagePlus },
      { href: "/dashboard/owner/equipment", label: "My Equipment", icon: Package },
      { href: "/dashboard/owner/rentals", label: "My Equipment Rental", icon: ClipboardList },
      { href: "/dashboard/profile", label: "My Profile", icon: UserRound },
    ],
  },
  admin: {
    title: "Admin",
    items: [
      { href: "/dashboard/admin", label: "Overview", icon: ChartColumn },
      { href: "/dashboard/admin/users", label: "All Users", icon: Users },
      { href: "/dashboard/admin/equipment", label: "All Equipment", icon: Package },
      { href: "/dashboard/admin/rentals", label: "All Rentals", icon: ReceiptText },
      { href: "/dashboard/admin/verifications", label: "Owner Verification", icon: ShieldCheck },
      { href: "/dashboard/admin/disputes", label: "Disputes", icon: Scale },
      { href: "/dashboard/profile", label: "My Profile", icon: UserRound },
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
  const current = nav.items
    .map((item) => item.href)
    .filter((href) => pathname === href || pathname.startsWith(`${href}/`))
    .sort((a, b) => b.length - a.length)[0];

  return (
    <SidebarProvider className="min-h-[calc(100svh-4rem)] [--sidebar-width:15rem]! 2xl:[--sidebar-width:16rem]!">
      <Sidebar className="top-16 !h-[calc(100svh-4rem)]">
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>{nav.title} dashboard</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {nav.items.map(({ href, label, icon: Icon }) => (
                  <SidebarMenuItem key={href}>
                    <SidebarMenuButton asChild isActive={href === current} tooltip={label}>
                      <Link href={href}>
                        <Icon /> <span>{label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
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
      </SidebarInset>
    </SidebarProvider>
  );
}

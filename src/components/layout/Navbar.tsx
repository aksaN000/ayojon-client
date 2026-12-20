"use client";

import { LayoutDashboard, LogOut, Menu } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { signOut, useSession } from "@/lib/auth-client";
import { clearApiToken } from "@/lib/use-api";
import type { Role } from "@/lib/types";
import { cn } from "@/lib/utils";
import AccountMenu, { UserAvatar } from "./AccountMenu";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/equipment", label: "All Equipment" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/about", label: "About us" },
];

function NavLinks({ vertical = false }: { vertical?: boolean }) {
  const pathname = usePathname();
  return LINKS.map(({ href, label }) => {
    const active = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
    return (
      <Link
        key={href}
        href={href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "relative px-3 py-2 text-sm font-medium transition-colors",
          vertical ? "rounded-lg text-base" : "after:absolute after:inset-x-3 after:-bottom-[0.95rem] after:h-0.5 after:rounded-full after:bg-turmeric after:transition-transform",
          active
            ? cn("text-foreground", vertical ? "bg-muted" : "after:scale-x-100")
            : cn("text-muted-foreground hover:text-foreground", !vertical && "after:scale-x-0"),
        )}
      >
        {label}
      </Link>
    );
  });
}

export default function Navbar() {
  const { data: session, isPending } = useSession();
  const router = useRouter();

  const logout = async () => {
    await signOut();
    clearApiToken();
    toast.success("You have logged out. See you soon!");
    router.push("/");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-xl print:hidden">
      <nav className="mx-auto flex h-16 w-full max-w-7xl 2xl:max-w-[88rem] 3xl:max-w-[104rem] items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <Logo />
          <div className="hidden items-center lg:flex">
            <NavLinks />
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          {isPending ? (
            <Skeleton className="h-9 w-32 rounded-full" />
          ) : session ? (
            <>
              <Button asChild variant="outline" className="mr-1.5 hidden rounded-full sm:inline-flex">
                <Link href="/dashboard">
                  <LayoutDashboard /> Dashboard
                </Link>
              </Button>
              <AccountMenu user={{ ...session.user, role: (session.user.role ?? undefined) as Role | undefined }} onLogout={logout} />
            </>
          ) : (
            <>
              <Button asChild variant="ghost" className="hidden rounded-full sm:inline-flex">
                <Link href="/login">Login</Link>
              </Button>
              <Button asChild className="rounded-full px-5">
                <Link href="/register">Register</Link>
              </Button>
            </>
          )}

          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetHeader>
                <SheetTitle asChild>
                  <div>
                    <Logo />
                  </div>
                </SheetTitle>
              </SheetHeader>
              <div className="flex flex-col gap-1 px-4">
                <NavLinks vertical />
                <div className="my-3 border-t" />
                {session ? (
                  <>
                    <div className="mb-3 flex items-center gap-3 px-1">
                      <UserAvatar user={session.user} className="size-10" />
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{session.user.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{session.user.email}</p>
                      </div>
                    </div>
                    <Button asChild>
                      <Link href="/dashboard">
                        <LayoutDashboard /> Dashboard
                      </Link>
                    </Button>
                    <Button variant="outline" className="mt-2" onClick={logout}>
                      <LogOut /> Logout
                    </Button>
                  </>
                ) : (
                  <>
                    <Button asChild variant="outline">
                      <Link href="/login">Login</Link>
                    </Button>
                    <Button asChild className="mt-2">
                      <Link href="/register">Register</Link>
                    </Button>
                  </>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
}

"use client";

import { LayoutDashboard, LogOut, Menu } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { signOut, useSession } from "@/lib/auth-client";
import { clearApiToken } from "@/lib/use-api";
import { cn, initials } from "@/lib/utils";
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
        className={cn(
          "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
          vertical && "text-base",
          active ? "bg-secondary text-secondary-foreground" : "text-muted-foreground hover:text-foreground",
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
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-md print:hidden">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />

        <div className="hidden items-center gap-1 lg:flex">
          <NavLinks />
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          {isPending ? (
            <Skeleton className="h-9 w-40 rounded-lg" />
          ) : session ? (
            <>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Link href="/dashboard/profile" aria-label="My profile">
                    <Avatar className="size-9 border-2 border-primary/20">
                      {session.user.image && <AvatarImage src={session.user.image} alt={session.user.name} />}
                      <AvatarFallback className="bg-secondary text-sm font-semibold">{initials(session.user.name)}</AvatarFallback>
                    </Avatar>
                  </Link>
                </TooltipTrigger>
                <TooltipContent side="bottom">{session.user.name}</TooltipContent>
              </Tooltip>
              <Button asChild className="hidden sm:inline-flex">
                <Link href="/dashboard">
                  <LayoutDashboard /> Dashboard
                </Link>
              </Button>
              <Button variant="outline" onClick={logout} aria-label="Logout" className="hidden sm:inline-flex">
                <LogOut /> Logout
              </Button>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" className="hidden sm:inline-flex">
                <Link href="/login">Login</Link>
              </Button>
              <Button asChild>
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

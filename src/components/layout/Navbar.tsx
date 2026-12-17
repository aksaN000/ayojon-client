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
        aria-current={active ? "page" : undefined}
        className={cn(
          "relative px-3 py-2 text-sm font-medium transition-colors",
          vertical ? "rounded-lg text-base" : "after:absolute after:inset-x-3 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-turmeric after:transition-transform",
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
    <header className="sticky top-0 z-40 flex h-16 items-center px-2 sm:px-4 print:hidden">
      <nav className="mx-auto flex h-13 w-full max-w-7xl 2xl:max-w-[88rem] 3xl:max-w-[104rem] items-center justify-between gap-4 rounded-2xl border bg-background/80 pl-4 pr-2 shadow-[0_10px_30px_-18px_rgb(0_0_0/0.35)] backdrop-blur-xl">
        <div className="flex items-center gap-6">
          <Logo />
          <div className="hidden items-center lg:flex">
            <NavLinks />
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          {isPending ? (
            <Skeleton className="h-9 w-40 rounded-xl" />
          ) : session ? (
            <>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Link href="/dashboard/profile" aria-label="My profile">
                    <Avatar className="size-9 ring-2 ring-turmeric/60 ring-offset-2 ring-offset-background">
                      {session.user.image && <AvatarImage src={session.user.image} alt={session.user.name} />}
                      <AvatarFallback className="bg-secondary text-sm font-semibold">{initials(session.user.name)}</AvatarFallback>
                    </Avatar>
                  </Link>
                </TooltipTrigger>
                <TooltipContent side="bottom">{session.user.name}</TooltipContent>
              </Tooltip>
              <Button asChild className="ml-1 hidden rounded-xl sm:inline-flex">
                <Link href="/dashboard">
                  <LayoutDashboard /> Dashboard
                </Link>
              </Button>
              <Button variant="ghost" onClick={logout} aria-label="Logout" className="hidden rounded-xl sm:inline-flex">
                <LogOut /> Logout
              </Button>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" className="hidden rounded-xl sm:inline-flex">
                <Link href="/login">Login</Link>
              </Button>
              <Button asChild className="rounded-xl">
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

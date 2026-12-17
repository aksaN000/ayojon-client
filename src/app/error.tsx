"use client";

import { RefreshCw, Unplug } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="px-2 sm:px-4">
      <div className="mx-auto flex min-h-[62vh] max-w-[90rem] flex-col items-center justify-center rounded-[2rem] bg-muted/70 px-4 py-20 text-center">
        <span className="flex size-16 items-center justify-center rounded-2xl bg-foreground text-background">
          <Unplug className="size-7" />
        </span>
        <h1 className="mt-6 text-3xl font-bold sm:text-4xl">Something came unplugged</h1>
        <p className="mt-3 max-w-md text-muted-foreground">We could not load this page. It is probably a brief hiccup, so please try again.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button size="lg" className="rounded-xl" onClick={reset}>
            <RefreshCw /> Try again
          </Button>
          <Button asChild size="lg" variant="outline" className="rounded-xl">
            <Link href="/">Go home</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

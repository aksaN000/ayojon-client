import { ArrowRight } from "lucide-react";
import Link from "next/link";
import Garland from "@/components/layout/Garland";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="px-2 sm:px-4">
      <div className="relative isolate mx-auto flex min-h-[62vh] max-w-[90rem] flex-col items-center justify-center overflow-hidden rounded-[2rem] bg-muted/70 px-4 py-20 text-center">
        <Garland className="absolute inset-x-0 top-0 text-foreground" />
        <p className="font-heading text-[7rem] font-extrabold leading-none tracking-tighter sm:text-[10rem]">
          4<span className="text-turmeric">0</span>4
        </p>
        <h1 className="mt-4 text-3xl font-bold sm:text-4xl">This page is not available to rent</h1>
        <p className="mt-3 max-w-md text-muted-foreground">The page you are looking for does not exist or was removed. The equipment is still here, though.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg" className="rounded-xl">
            <Link href="/equipment">
              Browse rentals <ArrowRight />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="rounded-xl">
            <Link href="/">Go home</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

import { PackageSearch } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 text-center">
      <span className="font-heading text-7xl font-bold text-primary/20">404</span>
      <PackageSearch className="-mt-6 size-12 text-primary" />
      <h1 className="mt-6 text-3xl font-bold">This page is not in stock</h1>
      <p className="mt-3 text-muted-foreground">The page you are looking for does not exist or was removed.</p>
      <div className="mt-8 flex gap-3">
        <Button asChild><Link href="/equipment">Browse equipment</Link></Button>
        <Button asChild variant="outline"><Link href="/">Go home</Link></Button>
      </div>
    </div>
  );
}

import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function Stars({ value, className }: { value: number; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-0.5", className)} role="img" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={cn("size-3.5", n <= Math.round(value) ? "fill-turmeric text-turmeric" : "text-muted-foreground/40")} />
      ))}
    </span>
  );
}

export function RatingSummary({ avg, count }: { avg: number; count: number }) {
  if (count === 0) return <span className="text-xs text-muted-foreground">New listing</span>;
  return (
    <span className="inline-flex items-center gap-1 text-xs">
      <Star className="size-3.5 fill-turmeric text-turmeric" />
      <span className="font-semibold">{avg.toFixed(1)}</span>
      <span className="text-muted-foreground">({count})</span>
    </span>
  );
}

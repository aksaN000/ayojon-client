"use client";

import { MessageSquareText, Star } from "lucide-react";
import { useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { formatDay } from "@/lib/format";
import type { Review } from "@/lib/types";
import { cn, initials } from "@/lib/utils";
import { Stars } from "./Rating";

const PREVIEW = 3;

function ReviewCard({ review, className, full = false }: { review: Review; className?: string; full?: boolean }) {
  return (
    <article className={cn("flex flex-col rounded-[1.4rem] border bg-card p-5", className)}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar className="size-9">
            <AvatarFallback className="bg-secondary text-xs font-semibold">{initials(review.customer.name)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{review.customer.name}</p>
            <p className="text-xs text-muted-foreground">{formatDay(review.createdAt)}</p>
          </div>
        </div>
        <Stars value={review.rating} />
      </div>
      <p className={cn("mt-3 text-sm leading-relaxed", !full && "line-clamp-5")}>{review.comment}</p>
    </article>
  );
}

export default function ReviewsSection({ reviews, average, total }: { reviews: Review[]; average: number; total: number }) {
  const [filter, setFilter] = useState<number | null>(null);
  const counts = [5, 4, 3, 2, 1].map((stars) => ({ stars, count: reviews.filter((r) => Math.round(r.rating) === stars).length }));
  const filtered = filter ? reviews.filter((r) => Math.round(r.rating) === filter) : reviews;

  if (reviews.length === 0) {
    return (
      <section className="mt-12">
        <h2 className="text-2xl font-bold">Reviews</h2>
        <p className="mt-3 text-muted-foreground">No reviews yet. Reviews appear after completed rentals.</p>
      </section>
    );
  }

  return (
    <section className="mt-12">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-2xl font-bold">Reviews</h2>
        {reviews.length > PREVIEW && <AllReviews reviews={reviews} filtered={filtered} counts={counts} filter={filter} setFilter={setFilter} />}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 rounded-[1.4rem] border bg-card p-5 sm:grid-cols-[auto_1fr] sm:items-center">
        <div className="text-center sm:pr-4">
          <p className="font-heading text-4xl font-bold">{average.toFixed(1)}</p>
          <Stars value={average} className="mt-1 justify-center" />
          <p className="mt-1 text-xs text-muted-foreground">
            {total} {total === 1 ? "review" : "reviews"} from completed rentals
          </p>
        </div>
        <ul className="space-y-1.5">
          {counts.map(({ stars, count }) => (
            <li key={stars} className="flex items-center gap-2 text-xs">
              <span className="flex w-7 items-center gap-0.5 text-muted-foreground">
                {stars} <Star className="size-3 fill-turmeric text-turmeric" />
              </span>
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                <span className="block h-full rounded-full bg-turmeric" style={{ width: `${reviews.length ? (count / reviews.length) * 100 : 0}%` }} />
              </span>
              <span className="w-6 text-right tabular-nums text-muted-foreground">{count}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="scrollbar-thin -mx-4 mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 md:pb-0">
        {reviews.slice(0, PREVIEW).map((review) => (
          <ReviewCard key={review._id} review={review} className="w-[85%] shrink-0 snap-start md:w-auto" />
        ))}
      </div>
      {reviews.length > PREVIEW && <p className="mt-2 text-xs text-muted-foreground md:hidden">Swipe for more, or open all reviews.</p>}
    </section>
  );
}

function AllReviews({
  reviews,
  filtered,
  counts,
  filter,
  setFilter,
}: {
  reviews: Review[];
  filtered: Review[];
  counts: { stars: number; count: number }[];
  filter: number | null;
  setFilter: (value: number | null) => void;
}) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="rounded-xl">
          <MessageSquareText /> Show all {reviews.length} reviews
        </Button>
      </DialogTrigger>
      <DialogContent className="flex max-h-[85vh] flex-col sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>All reviews</DialogTitle>
          <DialogDescription>Every review comes from a completed rental.</DialogDescription>
        </DialogHeader>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            aria-pressed={filter === null}
            onClick={() => setFilter(null)}
            className={cn("rounded-full border px-3 py-1 text-xs font-medium", filter === null ? "border-foreground bg-foreground text-background" : "text-muted-foreground")}
          >
            All {reviews.length}
          </button>
          {counts
            .filter(({ count }) => count > 0)
            .map(({ stars, count }) => (
              <button
                key={stars}
                type="button"
                aria-pressed={filter === stars}
                onClick={() => setFilter(stars)}
                className={cn("rounded-full border px-3 py-1 text-xs font-medium", filter === stars ? "border-foreground bg-foreground text-background" : "text-muted-foreground")}
              >
                {stars} stars ({count})
              </button>
            ))}
        </div>
        <div className="scrollbar-thin -mr-2 min-h-0 flex-1 space-y-3 overflow-y-auto pr-2">
          {filtered.map((review) => (
            <ReviewCard key={review._id} review={review} full />
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

import { Quote } from "lucide-react";
import { Stars } from "@/components/equipment/Rating";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import SectionHeading from "@/components/SectionHeading";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { apiFetch } from "@/lib/api";
import type { Review } from "@/lib/types";
import { initials } from "@/lib/utils";

export default async function Reviews() {
  const reviews = await apiFetch<Review[]>("/reviews/latest").catch(() => []);
  if (reviews.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 pt-24 sm:px-6">
      <SectionHeading align="center" eyebrow="Customer reviews" title="What renters say after the event" description="Reviews come only from completed rentals, so every one is from a real booking." />
      <Stagger className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {reviews.slice(0, 8).map((review) => (
          <StaggerItem key={review._id} className="flex h-full flex-col rounded-2xl border bg-card p-5">
            <div className="flex items-center justify-between">
              <Stars value={review.rating} />
              <Quote className="size-5 text-turmeric" />
            </div>
            <p className="mt-4 flex-1 text-sm leading-relaxed">{review.comment}</p>
            <div className="mt-5 flex items-center gap-3 border-t pt-4">
              <Avatar className="size-9">
                <AvatarFallback className="bg-secondary text-xs font-semibold text-secondary-foreground">{initials(review.customer.name)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{review.customer.name}</p>
                {review.equipmentName && <p className="truncate text-xs text-muted-foreground">Rented {review.equipmentName}</p>}
              </div>
            </div>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}

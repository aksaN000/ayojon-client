import { Stars } from "@/components/equipment/Rating";
import { Reveal } from "@/components/motion/Reveal";
import SectionHeading from "@/components/SectionHeading";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { apiFetch } from "@/lib/api";
import type { Review } from "@/lib/types";
import { initials } from "@/lib/utils";

function ReviewCard({ review, hidden }: { review: Review; hidden?: boolean }) {
  return (
    <figure aria-hidden={hidden} className="flex w-[22rem] shrink-0 flex-col rounded-[1.4rem] border bg-card p-6">
      <Stars value={review.rating} />
      <blockquote className="mt-4 line-clamp-4 flex-1 leading-relaxed">&ldquo;{review.comment}&rdquo;</blockquote>
      <figcaption className="mt-5 flex items-center gap-3">
        <Avatar className="size-10">
          <AvatarFallback className="bg-turmeric/25 text-sm font-semibold text-foreground">{initials(review.customer.name)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{review.customer.name}</p>
          {review.equipmentName && <p className="truncate text-xs text-muted-foreground">Rented {review.equipmentName}</p>}
        </div>
      </figcaption>
    </figure>
  );
}

function Row({ reviews, reverse }: { reviews: Review[]; reverse?: boolean }) {
  return (
    <div className="flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
      <div
        className="flex w-max animate-marquee items-stretch gap-4 pr-4 hover:[animation-play-state:paused]"
        style={{ "--marquee-duration": `${reviews.length * 9}s`, animationDirection: reverse ? "reverse" : undefined } as React.CSSProperties}
      >
        {[...reviews, ...reviews].map((review, i) => (
          <ReviewCard key={`${review._id}-${i}`} review={review} hidden={i >= reviews.length} />
        ))}
      </div>
    </div>
  );
}

export default async function Reviews() {
  const reviews = await apiFetch<Review[]>("/reviews/latest").catch(() => []);
  if (reviews.length === 0) return null;
  const half = Math.ceil(reviews.length / 2);

  return (
    <section className="pt-28">
      <div className="mx-auto max-w-7xl 2xl:max-w-[88rem] 3xl:max-w-[104rem] px-4 sm:px-6">
        <SectionHeading align="center" title="What renters say" highlight="after the return" description="Reviews come only from completed rentals, so every one is from a real booking." />
      </div>
      <Reveal className="mt-12 space-y-4">
        <Row reviews={reviews.slice(0, half)} />
        {reviews.length > 3 && <Row reviews={reviews.slice(half)} reverse />}
      </Reveal>
    </section>
  );
}

import Image from "next/image";
import { formatDateTime, taka } from "@/lib/format";
import { imageSrc } from "@/lib/images";
import type { Booking } from "@/lib/types";
import { cn } from "@/lib/utils";

export function PhotoRow({ title, photos, note }: { title: string; photos: string[]; note?: string }) {
  return (
    <div className="min-w-0 rounded-xl border p-3">
      <p className="text-xs font-semibold">{title}</p>
      {photos.length ? (
        <div className="mt-2 grid grid-cols-2 gap-2">
          {photos.map((url) => (
            <a
              key={url}
              href={imageSrc(url)}
              target="_blank"
              rel="noreferrer"
              className={cn("relative aspect-[4/3] overflow-hidden rounded-lg border bg-muted transition hover:opacity-90", photos.length === 1 && "col-span-2 aspect-auto h-44 w-full sm:h-56")}
            >
              <Image src={imageSrc(url)} alt={title} fill unoptimized sizes="320px" className="object-cover" />
            </a>
          ))}
        </div>
      ) : (
        <p className="mt-2 text-xs text-muted-foreground">No photos</p>
      )}
      {note && <p className="mt-2 text-xs text-muted-foreground">{note}</p>}
    </div>
  );
}

export default function ClaimDetails({ booking, className }: { booking: Booking; className?: string }) {
  const claim = booking.claim;
  if (!claim) return null;
  return (
    <div className={cn("space-y-4", className)}>
      <div className="rounded-xl bg-muted p-4 text-sm">
        <p>
          <span className="font-semibold">{booking.owner.name}</span> claims <span className="font-semibold">{taka(claim.amount)}</span> of the{" "}
          {taka(booking.price.deposit)} deposit.
        </p>
        <p className="mt-1 text-muted-foreground">&ldquo;{claim.reason}&rdquo;</p>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <PhotoRow
          title="Before: at handover"
          photos={booking.handover?.photos ?? []}
          note={booking.handover ? `${formatDateTime(booking.handover.at)}${booking.handover.note ? `. ${booking.handover.note}` : ""}` : undefined}
        />
        <PhotoRow
          title="After: at return"
          photos={booking.returned?.photos ?? []}
          note={booking.returned ? `${formatDateTime(booking.returned.at)}${booking.returned.note ? `. ${booking.returned.note}` : ""}` : undefined}
        />
      </div>
      {claim.reply && (
        <div className="rounded-xl border p-3 text-sm">
          <p className="text-xs font-semibold">{booking.customer.name}&apos;s reply</p>
          <p className="mt-1 text-muted-foreground">&ldquo;{claim.reply}&rdquo;</p>
          {claim.replyPhotos.length > 0 && <PhotoRow title="Renter's photos" photos={claim.replyPhotos} />}
        </div>
      )}
      {claim.decision && (
        <div className="rounded-xl border border-turmeric/40 bg-turmeric/10 p-3 text-sm">
          <p className="text-xs font-semibold">Ayojon&apos;s decision</p>
          <p className="mt-1">
            {claim.decision.keep > 0 ? `${taka(claim.decision.keep)} kept by the owner` : "Claim refunded in full"}
            {claim.decision.keep > 0 && claim.decision.keep < claim.amount ? `, ${taka(claim.amount - claim.decision.keep)} refunded` : ""}.
          </p>
          <p className="mt-1 text-muted-foreground">&ldquo;{claim.decision.note}&rdquo;</p>
        </div>
      )}
    </div>
  );
}

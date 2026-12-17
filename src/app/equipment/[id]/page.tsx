import { BadgeCheck, Box, CalendarClock, ChevronRight, FlaskConical, MapPin, Phone, ShieldCheck, Tag, Truck, Wrench } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import BookingDialog from "@/components/booking/BookingDialog";
import AvailabilityStrip from "@/components/equipment/AvailabilityStrip";
import { AvailabilityBadge } from "@/components/equipment/EquipmentCard";
import FavoriteButton from "@/components/equipment/FavoriteButton";
import PaymentCancelledToast from "@/components/equipment/PaymentCancelledToast";
import PhotoCreditLine from "@/components/PhotoCredit";
import { RatingSummary, Stars } from "@/components/equipment/Rating";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ApiError, apiFetch } from "@/lib/api";
import { formatDay, POLICY_TEXT, RENTAL_LABEL, RENTAL_UNIT, taka } from "@/lib/format";
import { imageSrc } from "@/lib/images";
import { getServerSession, serverFetch } from "@/lib/server-api";
import type { EquipmentDetails, Review } from "@/lib/types";
import { initials } from "@/lib/utils";

async function getItem(id: string) {
  try {
    return await serverFetch<EquipmentDetails>(`/equipment/${id}`);
  } catch (error) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 400)) notFound();
    if (error instanceof ApiError && (error.status === 401 || error.status === 403)) redirect(`/login?redirect=${encodeURIComponent(`/equipment/${id}`)}`);
    throw error;
  }
}

export async function generateMetadata({ params }: PageProps<"/equipment/[id]">): Promise<Metadata> {
  const { id } = await params;
  const item = await serverFetch<EquipmentDetails>(`/equipment/${id}`).catch(() => null);
  return { title: item ? item.name : "Equipment" };
}

function Info({ icon: Icon, label, value }: { icon: typeof Tag; label: string; value: React.ReactNode }) {
  return (
    <div className="flex gap-3 rounded-[1.2rem] border bg-card p-4">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-turmeric/20">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="mt-0.5 font-medium">{value}</p>
      </div>
    </div>
  );
}

export default async function EquipmentPage({ params }: PageProps<"/equipment/[id]">) {
  const { id } = await params;
  const [item, session, reviews] = await Promise.all([
    getItem(id),
    getServerSession(),
    apiFetch<Review[]>(`/reviews/equipment/${id}`).catch(() => []),
  ]);
  const role = (session?.user as { role?: string } | undefined)?.role ?? "customer";
  const canBook = role === "customer" && item.status === "approved";
  const service = item.serviceOption;

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
      <PaymentCancelledToast />
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
        <Link href="/" className="hover:text-foreground">
          Home
        </Link>
        <ChevronRight className="size-4" />
        <Link href="/equipment" className="hover:text-foreground">
          All equipment
        </Link>
        <ChevronRight className="size-4" />
        <Link href={`/equipment?category=${encodeURIComponent(item.category)}`} className="hover:text-foreground">
          {item.category}
        </Link>
      </nav>

      {item.status !== "approved" && (
        <p className="mt-4 rounded-xl border border-turmeric/50 bg-turmeric/10 p-3 text-sm">
          {item.status === "pending"
            ? "This listing is waiting for admin approval and is not public yet."
            : `This listing was rejected: ${item.rejectionReason}`}
        </p>
      )}

      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0">
          <div className="rounded-[1.8rem] border bg-card p-2">
            <div className="relative aspect-[16/10] overflow-hidden rounded-[1.4rem] bg-muted">
              <Image
                src={imageSrc(item.image)}
                alt={item.name}
                fill
                priority
                sizes="(min-width: 1024px) 60vw, 100vw"
                className="object-cover"
              />
              <div className="absolute left-4 top-4 flex gap-2">
                <Badge className="border-0 bg-background/92 text-foreground shadow-sm backdrop-blur">{item.category}</Badge>
                <AvailabilityBadge available={item.availableToday} total={item.totalQuantity} />
              </div>
              {item.seed && (
                <span className="absolute bottom-4 left-4 flex items-center gap-1.5 rounded-full bg-[#16181d]/80 px-3 py-1 text-xs font-medium text-white backdrop-blur">
                  <FlaskConical className="size-3.5 text-turmeric" /> Sample listing
                </span>
              )}
            </div>
          </div>

          <PhotoCreditLine url={item.image} className="mt-2 px-2" />

          <h1 className="mt-8 text-3xl font-bold leading-tight sm:text-4xl">{item.name}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
            <RatingSummary avg={item.ratingAvg} count={item.ratingCount} />
            <span className="flex items-center gap-1">
              <MapPin className="size-4" /> {item.location.area}, {item.location.district}
            </span>
            <span>
              {item.bookingCount} {item.bookingCount === 1 ? "rental" : "rentals"} so far
            </span>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            <Info icon={Tag} label="Rental price" value={`${taka(item.rentalPrice)} per ${RENTAL_UNIT[item.rentalType]}`} />
            <Info icon={CalendarClock} label="Rental type" value={RENTAL_LABEL[item.rentalType]} />
            <Info icon={Box} label="Available quantity" value={`${item.availableToday} free today, ${item.totalQuantity} in total`} />
            <Info icon={MapPin} label="Location" value={`${item.location.area}, ${item.location.district}`} />
            <Info icon={Wrench} label="Brand and model" value={`${item.brand} ${item.model}`} />
            <Info icon={ShieldCheck} label="Condition" value={item.condition} />
          </div>

          <section className="mt-10">
            <h2 className="text-2xl font-bold">About this equipment</h2>
            <p className="mt-3 whitespace-pre-line leading-relaxed text-muted-foreground">{item.description}</p>
            <ul className="mt-5 grid gap-2 text-sm sm:grid-cols-2">
              <li className="flex items-center gap-2 rounded-xl bg-muted p-3">
                <Truck className="size-4" />{" "}
                {item.deliveryFee > 0 ? `Delivery and pickup for ${taka(item.deliveryFee)}` : "Self pickup only"}
              </li>
              <li className="flex items-center gap-2 rounded-xl bg-muted p-3">
                <ShieldCheck className="size-4" /> {item.deposit > 0 ? `Refundable deposit ${taka(item.deposit)}` : "No deposit needed"}
              </li>
              {service.kind !== "none" && (
                <li className="flex items-center gap-2 rounded-xl bg-muted p-3">
                  <Wrench className="size-4" /> {service.kind === "operator" ? "Operator" : "Setup crew"} available for {taka(service.fee)}{" "}
                  {service.feeType === "per_day" ? "per day" : "per booking"}
                </li>
              )}
              {item.bufferDays > 0 && (
                <li className="flex items-center gap-2 rounded-xl bg-muted p-3">
                  <CalendarClock className="size-4" /> {item.bufferDays} day
                  {item.bufferDays > 1 ? "s" : ""} kept free after each rental for cleaning
                </li>
              )}
            </ul>
          </section>

          <section className="mt-10 grid gap-6 md:grid-cols-2">
            <div className="rounded-[1.4rem] border bg-card p-5">
              <h2 className="text-lg font-bold">Rental terms and conditions</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{item.terms}</p>
            </div>
            <div className="rounded-[1.4rem] border bg-card p-5">
              <h2 className="text-lg font-bold">Cancellation policy</h2>
              <p className="mt-2 inline-block rounded-full bg-turmeric/20 px-2.5 py-0.5 text-sm font-medium capitalize">
                {item.cancellationPolicy}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {POLICY_TEXT[item.cancellationPolicy]} Delivery, setup and the deposit are always refunded if you cancel.
              </p>
            </div>
          </section>

          <section className="mt-10">
            <h2 className="text-2xl font-bold">Availability for the next 6 weeks</h2>
            <p className="mt-1 text-sm text-muted-foreground">Units free on each day, including the days kept for cleaning.</p>
            <div className="mt-4 max-w-xl">
              <AvailabilityStrip equipmentId={item._id} total={item.totalQuantity} />
            </div>
          </section>

          <section className="mt-12">
            <h2 className="text-2xl font-bold">Reviews</h2>
            {reviews.length === 0 ? (
              <p className="mt-3 text-muted-foreground">No reviews yet. Reviews appear after completed rentals.</p>
            ) : (
              <ul className="mt-5 space-y-4">
                {reviews.map((review) => (
                  <li key={review._id} className="rounded-[1.4rem] border bg-card p-5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <Avatar className="size-9">
                          <AvatarFallback className="bg-secondary text-xs font-semibold">{initials(review.customer.name)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-semibold">{review.customer.name}</p>
                          <p className="text-xs text-muted-foreground">{formatDay(review.createdAt)}</p>
                        </div>
                      </div>
                      <Stars value={review.rating} />
                    </div>
                    <p className="mt-3 text-sm leading-relaxed">{review.comment}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <div className="overflow-hidden rounded-[1.6rem] border bg-card shadow-[0_24px_50px_-30px_rgb(0_0_0/0.45)]">
            <div className="relative overflow-hidden bg-[#16181d] p-6 text-white">
              <div className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-turmeric/25 blur-3xl" />
              <p className="relative text-sm text-white/60">Rent from</p>
              <p className="relative font-heading text-4xl font-bold text-turmeric">
                {taka(item.rentalPrice)}{" "}
                <span className="text-base font-medium text-white/70">/ {RENTAL_UNIT[item.rentalType]} per unit</span>
              </p>
              <p className="relative mt-2 flex items-center gap-2 text-sm text-white/75">
                <span className={item.availableToday > 0 ? "size-2 rounded-full bg-success" : "size-2 rounded-full bg-destructive"} />
                {item.availableToday} of {item.totalQuantity} free to rent today
              </p>
            </div>
            <div className="p-6">
              <div className="space-y-3">
                {canBook ? (
                  <>
                    <BookingDialog item={item} />
                    <FavoriteButton equipmentId={item._id} />
                  </>
                ) : item.isOwner ? (
                  <Button asChild variant="outline" size="lg" className="h-11 w-full">
                    <Link href={`/dashboard/owner/equipment/${item._id}/edit`}>Edit your listing</Link>
                  </Button>
                ) : (
                  <p className="rounded-xl bg-muted p-3 text-sm text-muted-foreground">
                    {role === "admin" ? "You are viewing as an admin." : "You are logged in as an owner."} Only customer accounts can book
                    equipment.
                  </p>
                )}
              </div>
              <p className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
                <ShieldCheck className="size-3.5" /> Full price shown before payment. Pay securely with Stripe.
              </p>
            </div>
          </div>

          <div className="rounded-[1.6rem] border bg-card p-6">
            <p className="text-sm font-semibold">Rented out by</p>
            <div className="mt-3 flex items-center gap-3">
              <Avatar className="size-12">
                {item.owner.image && <AvatarImage src={item.owner.image} alt={item.owner.name} />}
                <AvatarFallback className="bg-secondary font-semibold">{initials(item.owner.name)}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold">{item.owner.name}</p>
                {item.owner.verified ? (
                  <p className="flex items-center gap-1 text-xs font-medium text-success">
                    <BadgeCheck className="size-3.5" /> Verified owner
                  </p>
                ) : (
                  <p className="text-xs text-muted-foreground">Not verified yet</p>
                )}
              </div>
            </div>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Listings</dt>
                <dd className="font-medium">{item.owner.listings}</dd>
              </div>
              {item.owner.memberSince && (
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">On Ayojon since</dt>
                  <dd className="font-medium">{formatDay(item.owner.memberSince, { day: undefined })}</dd>
                </div>
              )}
              {item.owner.phone && (
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Phone</dt>
                  <dd className="flex items-center gap-1 font-medium">
                    <Phone className="size-3.5" /> {item.owner.phone}
                  </dd>
                </div>
              )}
            </dl>
            {item.seed && (
              <p className="mt-4 flex gap-2 rounded-xl bg-muted p-3 text-xs leading-relaxed text-muted-foreground">
                <FlaskConical className="mt-0.5 size-3.5 shrink-0" />
                This owner and listing are sample data for the demo, so no phone number is shown. Bookings still work in Stripe test mode.
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

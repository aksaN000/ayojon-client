import type { Metadata } from "next";
import OwnerRentals from "@/components/dashboard/owner/OwnerRentals";
import { PageTitle } from "@/components/dashboard/ui";

export const metadata: Metadata = { title: "My equipment rentals" };

export default function OwnerRentalsPage() {
  return (
    <div className="space-y-8">
      <PageTitle title="My Equipment Rental" description="Bookings for your equipment. Hand over and take back with photos, then settle the deposit." />
      <OwnerRentals />
    </div>
  );
}

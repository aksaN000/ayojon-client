import type { Metadata } from "next";
import AllRentals from "@/components/dashboard/admin/AllRentals";
import { PageTitle } from "@/components/dashboard/ui";

export const metadata: Metadata = { title: "All rentals" };

export default function AdminRentalsPage() {
  return (
    <div className="space-y-8">
      <PageTitle title="All Rentals" description="Every rental on the platform. Cancel a confirmed rental with a full refund to settle a dispute or an owner no-show." />
      <AllRentals />
    </div>
  );
}

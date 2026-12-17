import type { Metadata } from "next";
import AllRentals from "@/components/dashboard/admin/AllRentals";
import { PageTitle } from "@/components/dashboard/ui";

export const metadata: Metadata = { title: "All rentals" };

export default function AdminRentalsPage() {
  return (
    <div className="space-y-8">
      <PageTitle title="All Rentals" description="Every rental booking on the platform." />
      <AllRentals />
    </div>
  );
}

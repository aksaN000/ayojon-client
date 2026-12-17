import type { Metadata } from "next";
import MyRentals from "@/components/dashboard/customer/MyRentals";
import { PageTitle } from "@/components/dashboard/ui";
import { requireRole } from "@/lib/require-role";

export const metadata: Metadata = { title: "My rentals" };

export default async function RentalsPage() {
  await requireRole("customer");
  return (
    <div className="space-y-8">
      <PageTitle title="My Rentals" description="Every booking you have made, with payment and rental status." />
      <MyRentals />
    </div>
  );
}

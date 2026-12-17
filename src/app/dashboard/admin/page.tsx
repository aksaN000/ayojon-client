import type { Metadata } from "next";
import AdminOverview from "@/components/dashboard/admin/AdminOverview";
import { PageTitle } from "@/components/dashboard/ui";

export const metadata: Metadata = { title: "Admin dashboard" };

export default function AdminHome() {
  return (
    <div className="space-y-8">
      <PageTitle title="Platform overview" description="Users, equipment, bookings and payments across Ayojon." />
      <AdminOverview />
    </div>
  );
}

import type { Metadata } from "next";
import CustomerOverview from "@/components/dashboard/customer/CustomerOverview";
import { PageTitle } from "@/components/dashboard/ui";
import { requireRole } from "@/lib/require-role";

export const metadata: Metadata = { title: "Overview" };

export default async function CustomerOverviewPage() {
  const { session } = await requireRole("customer");
  return (
    <div className="space-y-8">
      <PageTitle title={`Hello, ${session.user.name.split(" ")[0]}`} description="What needs doing, what you spent and where your rentals stand." />
      <CustomerOverview />
    </div>
  );
}

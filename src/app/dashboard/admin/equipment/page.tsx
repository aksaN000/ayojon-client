import type { Metadata } from "next";
import { Suspense } from "react";
import AllEquipment from "@/components/dashboard/admin/AllEquipment";
import { PageTitle } from "@/components/dashboard/ui";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "All equipment" };

export default function AdminEquipmentPage() {
  return (
    <div className="space-y-8">
      <PageTitle title="All Equipment" description="Approve, reject, update or delete listings." />
      <Suspense fallback={<Skeleton className="h-96 w-full rounded-2xl" />}>
        <AllEquipment />
      </Suspense>
    </div>
  );
}

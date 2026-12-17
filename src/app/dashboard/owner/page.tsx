import type { Metadata } from "next";
import OwnerOverview from "@/components/dashboard/owner/OwnerOverview";
import { PageTitle } from "@/components/dashboard/ui";
import { getServerSession } from "@/lib/server-api";

export const metadata: Metadata = { title: "Owner dashboard" };

export default async function OwnerHome() {
  const session = await getServerSession();
  return (
    <div className="space-y-8">
      <PageTitle title={`Welcome back, ${session?.user.name.split(" ")[0] ?? "owner"}`} description="How your rental business is doing." />
      <OwnerOverview />
    </div>
  );
}

import type { Metadata } from "next";
import Disputes from "@/components/dashboard/admin/Disputes";
import { PageTitle } from "@/components/dashboard/ui";

export const metadata: Metadata = { title: "Disputes" };

export default function DisputesPage() {
  return (
    <div className="space-y-8">
      <PageTitle title="Disputes" description="Decide disputed damage claims and settle overdue returns. Every decision is shown to both sides." />
      <Disputes />
    </div>
  );
}

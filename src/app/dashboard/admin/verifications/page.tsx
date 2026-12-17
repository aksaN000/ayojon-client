import type { Metadata } from "next";
import Verifications from "@/components/dashboard/admin/Verifications";
import { PageTitle } from "@/components/dashboard/ui";

export const metadata: Metadata = { title: "Owner verification" };

export default function VerificationsPage() {
  return (
    <div className="space-y-8">
      <PageTitle title="Owner Verification" description="Check documents and give owners the verified badge." />
      <Verifications />
    </div>
  );
}

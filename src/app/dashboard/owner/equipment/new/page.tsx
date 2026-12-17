import type { Metadata } from "next";
import EquipmentForm from "@/components/dashboard/owner/EquipmentForm";
import { PageTitle } from "@/components/dashboard/ui";
import { requireRole } from "@/lib/require-role";

export const metadata: Metadata = { title: "Add equipment" };

export default async function NewEquipmentPage() {
  const { session } = await requireRole("owner");
  return (
    <div className="max-w-5xl space-y-8">
      <PageTitle title="Add Equipment" description="List an item for rent. It goes live once an admin approves it." />
      <EquipmentForm owner={{ name: session.user.name, email: session.user.email }} afterSave="/dashboard/owner/equipment" />
    </div>
  );
}

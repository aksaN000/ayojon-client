import type { Metadata } from "next";
import { notFound } from "next/navigation";
import EquipmentForm from "@/components/dashboard/owner/EquipmentForm";
import { PageTitle } from "@/components/dashboard/ui";
import { requireRole } from "@/lib/require-role";
import { serverFetch } from "@/lib/server-api";
import type { Equipment } from "@/lib/types";

export const metadata: Metadata = { title: "Update equipment" };

export default async function EditEquipmentPage({ params }: PageProps<"/dashboard/owner/equipment/[id]/edit">) {
  const { session } = await requireRole("owner");
  const { id } = await params;
  const item = await serverFetch<Equipment & { isOwner: boolean }>(`/equipment/${id}`).catch(() => null);
  if (!item || !item.isOwner) notFound();
  return (
    <div className="max-w-5xl space-y-8">
      <PageTitle title="Update Equipment" description={item.name} />
      <EquipmentForm item={item} owner={{ name: session.user.name, email: session.user.email }} afterSave="/dashboard/owner/equipment" />
    </div>
  );
}

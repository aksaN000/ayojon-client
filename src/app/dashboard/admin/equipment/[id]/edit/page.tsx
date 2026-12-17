import type { Metadata } from "next";
import { notFound } from "next/navigation";
import EquipmentForm from "@/components/dashboard/owner/EquipmentForm";
import { PageTitle } from "@/components/dashboard/ui";
import { serverFetch } from "@/lib/server-api";
import type { Equipment } from "@/lib/types";

export const metadata: Metadata = { title: "Update equipment" };

export default async function AdminEditEquipmentPage({ params }: PageProps<"/dashboard/admin/equipment/[id]/edit">) {
  const { id } = await params;
  const item = await serverFetch<Equipment & { owner: { name: string } }>(`/equipment/${id}`).catch(() => null);
  if (!item) notFound();
  return (
    <div className="max-w-5xl space-y-8">
      <PageTitle title="Update Equipment" description={`Editing as admin: ${item.name}`} />
      <EquipmentForm item={item} owner={{ name: item.owner.name }} afterSave="/dashboard/admin/equipment" />
    </div>
  );
}

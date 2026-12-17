import { PackagePlus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import MyEquipment from "@/components/dashboard/owner/MyEquipment";
import { PageTitle } from "@/components/dashboard/ui";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "My equipment" };

export default function MyEquipmentPage() {
  return (
    <div className="space-y-8">
      <PageTitle title="My Equipment" description="Everything you have listed, with approval status and today's stock.">
        <Button asChild>
          <Link href="/dashboard/owner/equipment/new"><PackagePlus /> Add equipment</Link>
        </Button>
      </PageTitle>
      <MyEquipment />
    </div>
  );
}

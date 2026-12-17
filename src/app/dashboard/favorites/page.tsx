import type { Metadata } from "next";
import Favorites from "@/components/dashboard/customer/Favorites";
import { PageTitle } from "@/components/dashboard/ui";
import { requireRole } from "@/lib/require-role";

export const metadata: Metadata = { title: "Favourites" };

export default async function FavoritesPage() {
  await requireRole("customer");
  return (
    <div className="space-y-8">
      <PageTitle title="Favorites" description="Equipment you saved for later." />
      <Favorites />
    </div>
  );
}

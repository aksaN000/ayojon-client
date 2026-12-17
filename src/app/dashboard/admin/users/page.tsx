import type { Metadata } from "next";
import AllUsers from "@/components/dashboard/admin/AllUsers";
import { PageTitle } from "@/components/dashboard/ui";

export const metadata: Metadata = { title: "All users" };

export default function UsersPage() {
  return (
    <div className="space-y-8">
      <PageTitle title="All Users" description="Change roles and suspend or reactivate accounts." />
      <AllUsers />
    </div>
  );
}

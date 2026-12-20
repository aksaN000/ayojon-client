import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/server-api";

export default async function DashboardHome() {
  const session = await getServerSession();
  const role = (session?.user as { role?: string } | undefined)?.role;
  redirect(role === "admin" ? "/dashboard/admin" : role === "owner" ? "/dashboard/owner" : "/dashboard/overview");
}

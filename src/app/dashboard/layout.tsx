import { redirect } from "next/navigation";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { getServerSession } from "@/lib/server-api";
import type { Role } from "@/lib/types";

export default async function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  const session = await getServerSession();
  if (!session) redirect("/login?redirect=/dashboard");
  const role = ((session.user as { role?: Role }).role ?? "customer") as Role;
  return (
    <DashboardShell role={role} user={{ name: session.user.name, email: session.user.email, image: session.user.image }}>
      {children}
    </DashboardShell>
  );
}

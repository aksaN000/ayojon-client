import { redirect } from "next/navigation";
import { getServerSession } from "./server-api";
import type { Role } from "./types";

export async function requireRole(...roles: Role[]) {
  const session = await getServerSession();
  if (!session) redirect("/login?redirect=/dashboard");
  const role = ((session.user as { role?: Role }).role ?? "customer") as Role;
  if (!roles.includes(role)) redirect("/dashboard");
  return { session, role };
}

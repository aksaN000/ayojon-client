import { requireRole } from "@/lib/require-role";

export default async function OwnerLayout({ children }: LayoutProps<"/dashboard/owner">) {
  await requireRole("owner");
  return children;
}

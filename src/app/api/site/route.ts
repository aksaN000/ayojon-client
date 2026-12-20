import { revalidateTag } from "next/cache";
import { getServerSession } from "@/lib/server-api";

export async function POST() {
  const session = await getServerSession();
  if ((session?.user as { role?: string } | undefined)?.role !== "admin") {
    return Response.json({ message: "Only admins can do this" }, { status: 403 });
  }
  revalidateTag("site", { expire: 0 });
  return Response.json({ message: "Site mode refreshed" });
}

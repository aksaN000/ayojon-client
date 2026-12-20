"use client";

import { ShieldCheck } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDay } from "@/lib/format";
import { sendJson } from "@/lib/use-api";
import { useApiData } from "@/lib/use-api-data";
import { EmptyState } from "../ui";

type Request = { _id: string; name: string; email: string; ownerVerification: { documentUrl: string }; createdAt: string };

function RequestCard({ request, onDone }: { request: Request; onDone: () => void }) {
  const [note, setNote] = useState("");
  const decide = async (status: "verified" | "rejected") => {
    if (status === "rejected" && note.trim().length < 5) return toast.error("Tell the owner why, so they can fix it");
    try {
      const { message } = await sendJson<{ message: string }>(`/admin/users/${request._id}/verification`, "PATCH", { status, note });
      toast.success(message);
      onDone();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };
  return (
    <div className="grid grid-cols-1 gap-5 rounded-2xl border bg-card p-5 md:grid-cols-[260px_1fr]">
      <a href={request.ownerVerification.documentUrl} target="_blank" rel="noreferrer" className="relative block aspect-[4/3] overflow-hidden rounded-xl border bg-muted">
        <Image src={request.ownerVerification.documentUrl} alt={`Document from ${request.name}`} fill unoptimized sizes="260px" className="object-cover" />
      </a>
      <div className="flex min-w-0 flex-col">
        <p className="text-lg font-semibold">{request.name}</p>
        <p className="break-words text-sm text-muted-foreground">{request.email} · joined {formatDay(request.createdAt)}</p>
        <p className="mt-3 text-sm">Check that the name on the NID or trade licence matches the account and the business name shown on listings.</p>
        <Input aria-label="Note for the owner" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Reason, if rejecting" className="mt-4" />
        <div className="mt-3 flex flex-wrap gap-2">
          <Button onClick={() => decide("verified")}><ShieldCheck /> Verify owner</Button>
          <Button variant="outline" className="text-destructive hover:text-destructive" onClick={() => decide("rejected")}>Reject</Button>
        </div>
      </div>
    </div>
  );
}

export default function Verifications() {
  const { data, error, reload } = useApiData<Request[]>("/admin/verifications");
  if (error) return <p className="rounded-2xl border border-dashed p-8 text-center text-muted-foreground">{error}</p>;
  if (!data) return <Skeleton className="h-64 w-full rounded-2xl" />;
  if (data.length === 0) return <EmptyState icon={ShieldCheck} title="All caught up" text="No owners are waiting for verification." />;
  return (
    <div className="space-y-4">
      {data.map((request) => <RequestCard key={request._id} request={request} onDone={reload} />)}
    </div>
  );
}

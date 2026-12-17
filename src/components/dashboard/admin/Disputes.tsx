"use client";

import { Clock, Scale } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import ClaimDetails from "@/components/dashboard/ClaimDetails";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDay, plural, taka } from "@/lib/format";
import type { Booking } from "@/lib/types";
import { sendJson } from "@/lib/use-api";
import { useApiData } from "@/lib/use-api-data";
import { EmptyState } from "../ui";

function OwnerRecord({ booking }: { booking: Booking }) {
  const record = booking.ownerRecord;
  if (!record) return null;
  return (
    <p className="text-xs text-muted-foreground">
      {booking.owner.name}: {plural(record.rentals, "completed rental")}, {plural(record.claims, "damage claim")}, {record.overturned} overturned by admins
    </p>
  );
}

function Decision({ max, onSubmit, presets }: { max: number; onSubmit: (keep: number, note: string) => Promise<void>; presets: { label: string; keep: number }[] }) {
  const [keep, setKeep] = useState<number | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (value: number) => {
    if (note.trim().length < 5) return toast.error("Explain the decision in at least 5 characters");
    setBusy(true);
    try {
      await onSubmit(value, note.trim());
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="space-y-3 rounded-xl border p-4">
      <div className="space-y-1.5">
        <Label>Decision note (shown to both sides)</Label>
        <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="What the evidence shows" aria-label="Decision note" />
      </div>
      <div className="flex flex-wrap items-end gap-2">
        {presets.map((preset) => (
          <Button key={preset.label} variant={preset.keep === 0 ? "outline" : "default"} disabled={busy} onClick={() => submit(preset.keep)}>
            {preset.label}
          </Button>
        ))}
        <div className="flex items-end gap-2">
          <div className="space-y-1.5">
            <Label className="text-xs">Or owner keeps (৳)</Label>
            <Input
              type="number"
              min={0}
              max={max}
              value={keep ?? ""}
              onChange={(e) => setKeep(e.target.value === "" ? null : Math.max(0, Math.min(max, Math.floor(Number(e.target.value) || 0))))}
              className="w-28"
              aria-label="Amount the owner keeps"
            />
          </div>
          <Button variant="secondary" disabled={busy || keep === null} onClick={() => keep !== null && submit(keep)}>
            Split
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function Disputes() {
  const { data, error, reload } = useApiData<{ disputes: Booking[]; overdue: Booking[] }>("/admin/disputes");

  const decide = (path: string) => async (keep: number, note: string) => {
    try {
      const { message } = await sendJson<{ message: string }>(path, "PATCH", { keep, note });
      toast.success(message);
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  if (error) return <p className="text-destructive">{error}</p>;
  if (!data) return <Skeleton className="h-72 w-full rounded-2xl" />;

  return (
    <div className="space-y-10">
      <section className="space-y-4">
        <h2 className="text-xl font-bold">Disputed damage claims</h2>
        {data.disputes.length === 0 ? (
          <EmptyState icon={Scale} title="No open disputes" text="When a renter disputes an owner's damage claim, it appears here." />
        ) : (
          data.disputes.map((booking) => (
            <article key={booking._id} className="min-w-0 space-y-4 rounded-2xl border bg-card p-5">
              <div>
                <p className="text-lg font-semibold">{booking.equipment.name}</p>
                <p className="text-sm text-muted-foreground">
                  {booking.customer.name} rented {booking.quantity} from {booking.owner.name}, {formatDay(booking.startDate)} to {formatDay(booking.endDate)}
                </p>
                <OwnerRecord booking={booking} />
              </div>
              <ClaimDetails booking={booking} />
              <Decision
                max={booking.claim!.amount}
                onSubmit={decide(`/admin/disputes/${booking._id}`)}
                presets={[
                  { label: `Uphold: owner keeps ${taka(booking.claim!.amount)}`, keep: booking.claim!.amount },
                  { label: `Refund the renter ${taka(booking.claim!.amount)}`, keep: 0 },
                ]}
              />
            </article>
          ))
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-bold">Overdue returns</h2>
        <p className="text-sm text-muted-foreground">
          Rentals that ended more than 3 days ago without a recorded return. The deposit stays held until the owner records the return or an admin settles it.
        </p>
        {data.overdue.length === 0 ? (
          <EmptyState icon={Clock} title="Nothing overdue" text="Every rental that ended has been returned." />
        ) : (
          data.overdue.map((booking) => (
            <article key={booking._id} className="min-w-0 space-y-4 rounded-2xl border bg-card p-5">
              <div>
                <p className="text-lg font-semibold">{booking.equipment.name}</p>
                <p className="text-sm text-muted-foreground">
                  {booking.customer.name} ({booking.contactNumber}) rented {booking.quantity} from {booking.owner.name}. Due back {formatDay(booking.endDate)}. Deposit{" "}
                  {taka(booking.price.deposit)}.
                </p>
                <OwnerRecord booking={booking} />
              </div>
              <Decision
                max={booking.price.deposit}
                onSubmit={decide(`/admin/rentals/${booking._id}/settle`)}
                presets={[
                  { label: "Returned fine: refund deposit", keep: 0 },
                  { label: `Not returned: release ${taka(booking.price.deposit)} to owner`, keep: booking.price.deposit },
                ]}
              />
            </article>
          ))
        )}
      </section>
    </div>
  );
}

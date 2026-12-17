"use client";

import { KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import type { Booking } from "@/lib/types";

export default function RentalCode({ booking }: { booking: Booking }) {
  const pickup = booking.status === "confirmed";
  const code = pickup ? booking.pickupCode : booking.returnCode;
  if (!code) return null;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm" variant={pickup ? "outline" : "default"}>
          <KeyRound /> {pickup ? "Pickup code" : "Return code"}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>{pickup ? "Your pickup code" : "Your return code"}</DialogTitle>
          <DialogDescription>
            {pickup
              ? `Give this code to ${booking.owner.name} only when you have received all ${booking.quantity} of ${booking.equipment.name} in good condition.`
              : `Give this code to ${booking.owner.name} only when you hand back all ${booking.quantity} of ${booking.equipment.name}.`}
          </DialogDescription>
        </DialogHeader>
        <p className="rounded-2xl bg-muted py-6 text-center font-heading text-4xl font-bold tabular-nums tracking-[0.35em]">{code}</p>
        <p className="text-xs leading-relaxed text-muted-foreground">
          The owner cannot record the {pickup ? "handover" : "return"} without this code, so it proves you were there. Never share it over the
          phone before the {pickup ? "items reach you" : "items are back with the owner"}.
        </p>
      </DialogContent>
    </Dialog>
  );
}

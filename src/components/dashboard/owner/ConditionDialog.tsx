"use client";

import { Camera } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import PhotoListField from "@/components/forms/PhotoListField";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { taka } from "@/lib/format";
import type { Booking } from "@/lib/types";
import { sendJson } from "@/lib/use-api";

export default function ConditionDialog({ booking, kind, onDone }: { booking: Booking; kind: "handover" | "return"; onDone: () => void }) {
  const [open, setOpen] = useState(false);
  const [photos, setPhotos] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [claim, setClaim] = useState(0);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState("");
  const deposit = booking.price.deposit;
  const isReturn = kind === "return";
  const sampleCode = booking.sampleCodes?.[isReturn ? "return" : "pickup"];

  const submit = async () => {
    if (!/^\d{6}$/.test(code)) return toast.error(`Enter the renter's 6-digit ${isReturn ? "return" : "pickup"} code`);
    if (photos.length === 0) return toast.error("Add at least one photo of the equipment");
    if (isReturn && claim > 0 && reason.trim().length < 5) return toast.error("Explain what was damaged or missing");
    if (isReturn && (claim < 0 || claim > deposit)) return toast.error(`The claim must be between ৳0 and ${taka(deposit)}`);
    setBusy(true);
    try {
      const { message } = await sendJson<{ message: string }>(
        `/bookings/${booking._id}/${isReturn ? "return" : "handover"}`,
        "PATCH",
        isReturn ? { code, photos, note, damageClaim: claim, claimReason: reason } : { code, photos, note },
      );
      toast.success(message);
      setOpen(false);
      onDone();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant={isReturn ? "default" : "outline"}>
          <Camera /> {isReturn ? "Record return" : "Hand over"}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isReturn ? "Record the return" : "Hand over the equipment"}</DialogTitle>
          <DialogDescription>
            {booking.quantity} x {booking.equipment.name} for {booking.customer.name}. The renter&apos;s code confirms they were there, and the
            photos are timestamped.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor={`${kind}-code`}>Renter&apos;s {isReturn ? "return" : "pickup"} code</Label>
            <Input
              id={`${kind}-code`}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              inputMode="numeric"
              autoComplete="off"
              placeholder="6 digits"
              className="h-12 text-center font-heading text-2xl tracking-[0.4em]"
            />
            <p className="text-xs text-muted-foreground">
              {isReturn
                ? "Ask the renter for the return code on their My Rentals page once everything is back with you."
                : "Ask the renter for the pickup code on their My Rentals page once they have the items."}
            </p>
            {sampleCode && (
              <div className="flex items-center justify-between gap-3 rounded-xl bg-muted p-3 text-xs text-muted-foreground">
                <span>Sample renters cannot log in, so this sample booking&apos;s code is {sampleCode}.</span>
                <Button type="button" size="sm" variant="outline" onClick={() => setCode(sampleCode)}>
                  Fill in
                </Button>
              </div>
            )}
          </div>
          <div className="space-y-2">
            <Label>Condition photos</Label>
            <PhotoListField value={photos} onChange={setPhotos} />
          </div>
          <div className="space-y-2">
            <Label htmlFor={`${kind}-note`}>Note</Label>
            <Textarea id={`${kind}-note`} value={note} onChange={(e) => setNote(e.target.value)} rows={2} placeholder={isReturn ? "Counted and checked on return" : "Counted and checked with the customer"} />
          </div>
          {isReturn && deposit > 0 && (
            <div className="space-y-3 rounded-xl border bg-muted/40 p-4">
              <p className="text-sm font-medium">Deposit: {taka(deposit)}</p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-[140px_1fr]">
                <div className="space-y-1.5">
                  <Label htmlFor="claim">Keep for damage (৳)</Label>
                  <Input id="claim" type="number" min={0} max={deposit} value={claim} onChange={(e) => setClaim(Math.max(0, Math.floor(Number(e.target.value) || 0)))} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="reason">Reason</Label>
                  <Input id="reason" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Only if you keep part of the deposit" disabled={claim === 0} />
                </div>
              </div>
              <p className="text-sm text-muted-foreground">
                {taka(Math.max(0, deposit - claim))} will be refunded to the renter&apos;s card now.
                {claim > 0
                  ? ` The ${taka(claim)} claim is held: the renter sees your photos and reason and has 48 hours to accept or dispute it. With no reply it is yours; if disputed, an admin decides.`
                  : ""}
              </p>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button onClick={submit} disabled={busy}>
            {busy ? "Saving..." : isReturn ? "Complete return" : "Confirm handover"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

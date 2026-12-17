"use client";

import { Scale } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import ClaimDetails from "@/components/dashboard/ClaimDetails";
import PhotoListField from "@/components/forms/PhotoListField";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CLAIM_STATUS, formatDateTime, taka } from "@/lib/format";
import type { Booking } from "@/lib/types";
import { sendJson } from "@/lib/use-api";

export default function ClaimDialog({ booking, onDone }: { booking: Booking; onDone: () => void }) {
  const [open, setOpen] = useState(false);
  const [disputing, setDisputing] = useState(false);
  const [reply, setReply] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const claim = booking.claim;
  if (!claim) return null;
  const awaitingReply = claim.status === "pending" && new Date(claim.respondBy) > new Date();

  const respond = async (body: object) => {
    setBusy(true);
    try {
      const { message } = await sendJson<{ message: string }>(`/bookings/${booking._id}/claim`, "POST", body);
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
        <Button size="sm" variant={awaitingReply ? "default" : "outline"}>
          <Scale /> {awaitingReply ? "Review claim" : "Damage claim"}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Damage claim: {taka(claim.amount)}</DialogTitle>
          <DialogDescription>
            {awaitingReply
              ? `The rest of your deposit is already refunded. This amount is held until you respond or ${formatDateTime(claim.respondBy)}; with no response it goes to the owner.`
              : CLAIM_STATUS[claim.status].label}
          </DialogDescription>
        </DialogHeader>
        <ClaimDetails booking={booking} />
        {awaitingReply && !disputing && (
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="outline" disabled={busy} onClick={() => setDisputing(true)}>
              Dispute it
            </Button>
            <Button disabled={busy} onClick={() => respond({ action: "accept" })}>
              Accept the claim
            </Button>
          </div>
        )}
        {awaitingReply && disputing && (
          <div className="space-y-3 rounded-xl border p-4">
            <div className="space-y-1.5">
              <Label htmlFor="dispute-reply">What happened?</Label>
              <Textarea
                id="dispute-reply"
                rows={4}
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                placeholder="For example: the dent was already there at delivery, see my photo"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Your photos (optional)</Label>
              <PhotoListField value={photos} onChange={setPhotos} max={4} />
            </div>
            <p className="text-xs text-muted-foreground">An admin compares the handover and return photos with both explanations and decides. The amount stays held until then.</p>
            <div className="flex flex-wrap justify-end gap-2">
              <Button variant="ghost" disabled={busy} onClick={() => setDisputing(false)}>
                Back
              </Button>
              <Button
                disabled={busy}
                onClick={() => (reply.trim().length < 10 ? toast.error("Explain what happened in at least 10 characters") : respond({ action: "dispute", reply, photos }))}
              >
                Send dispute
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

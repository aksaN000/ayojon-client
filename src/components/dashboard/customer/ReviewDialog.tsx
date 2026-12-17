"use client";

import { Star } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import type { Booking } from "@/lib/types";
import { sendJson } from "@/lib/use-api";
import { cn } from "@/lib/utils";

export default function ReviewDialog({ booking, onDone }: { booking: Booking; onDone: () => void }) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (rating === 0) return toast.error("Please choose a rating");
    if (comment.trim().length < 10) return toast.error("Please write at least 10 characters");
    setBusy(true);
    try {
      const { message } = await sendJson<{ message: string }>("/reviews", "POST", { bookingId: booking._id, rating, comment });
      toast.success(message);
      setOpen(false);
      onDone();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">Write a review</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Review {booking.equipment.name}</DialogTitle>
          <DialogDescription>Your review helps other renters choose well. It is shown with your name.</DialogDescription>
        </DialogHeader>
        <div className="flex gap-1" role="radiogroup" aria-label="Rating">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={n === 1 ? "1 star" : `${n} stars`} onClick={() => setRating(n)}>
              <Star className={cn("size-8 transition", n <= rating ? "fill-turmeric text-turmeric" : "text-muted-foreground/40 hover:text-turmeric")} />
            </button>
          ))}
        </div>
        <Textarea aria-label="Your review" value={comment} onChange={(e) => setComment(e.target.value)} rows={4} placeholder="How was the equipment, the delivery and the owner?" maxLength={600} />
        <DialogFooter>
          <Button onClick={submit} disabled={busy}>
            {busy ? "Posting..." : "Post review"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

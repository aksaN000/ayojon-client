"use client";

import { FlaskConical, Loader2, Radio } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { useSite } from "@/components/SiteContext";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { sendJson } from "@/lib/use-api";
import { cn } from "@/lib/utils";

const COPY = {
  live: {
    title: "Go live?",
    points: [
      "Every sample listing and sample review is hidden from the site.",
      "The two demo accounts are signed out and can no longer sign in.",
      "Admin lists and numbers count real people and real rentals only.",
      "The nightly sample refresh pauses. Booking status updates keep running.",
    ],
    action: "Go live",
  },
  demo: {
    title: "Back to demo?",
    points: [
      "Sample listings and reviews show again, exactly as they were.",
      "The demo customer and demo owner can sign in again.",
      "Admin lists and numbers include the sample data again.",
      "The nightly sample refresh starts again at 2 am Dhaka time.",
    ],
    action: "Switch to demo",
  },
};

export default function SiteModeCard() {
  const site = useSite();
  const router = useRouter();
  const [mode, setMode] = useState(site.mode);
  const [asking, setAsking] = useState(false);
  const [saving, setSaving] = useState(false);
  const target = mode === "demo" ? "live" : "demo";
  const live = mode === "live";

  async function apply() {
    setSaving(true);
    try {
      const result = await sendJson<{ message: string; mode: "demo" | "live" }>("/site", "PATCH", { mode: target });
      setMode(result.mode);
      await fetch("/api/site", { method: "POST" });
      toast.success(result.message);
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSaving(false);
      setAsking(false);
    }
  }

  return (
    <section className={cn("flex flex-col gap-4 rounded-2xl border p-5 sm:flex-row sm:items-center sm:justify-between", live ? "border-success/40 bg-success/5" : "border-turmeric/40 bg-turmeric/5")}>
      <div className="flex gap-4">
        <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl", live ? "bg-success/15 text-success" : "bg-turmeric/20 text-accent-foreground dark:text-turmeric")}>
          {live ? <Radio className="size-5" /> : <FlaskConical className="size-5" />}
        </span>
        <div>
          <p className="font-semibold">{live ? "Ayojon is live" : "Ayojon is in demo mode"}</p>
          <p className="mt-0.5 max-w-2xl text-sm text-muted-foreground">
            {live
              ? "Only real owners, listings and rentals are shown. Sample data is kept aside and comes back if you switch to demo."
              : "Sample owners, listings and reviews fill the site, and visitors can try the demo accounts. Go live before real customers arrive."}
            {site.testPayments && " Payments use Stripe test keys."}
          </p>
        </div>
      </div>
      <Button variant={live ? "outline" : "default"} className="shrink-0" onClick={() => setAsking(true)}>
        {live ? "Switch to demo" : "Go live"}
      </Button>

      <AlertDialog open={asking} onOpenChange={(open) => !saving && setAsking(open)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{COPY[target].title}</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <ul className="mt-1 list-disc space-y-1.5 pl-5 text-left">
                {COPY[target].points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={saving}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={saving}
              onClick={(event) => {
                event.preventDefault();
                apply();
              }}
            >
              {saving && <Loader2 className="animate-spin" />} {COPY[target].action}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}

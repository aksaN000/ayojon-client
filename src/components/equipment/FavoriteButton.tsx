"use client";

import { Heart } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authedFetch, sendJson } from "@/lib/use-api";
import { cn } from "@/lib/utils";

export default function FavoriteButton({ equipmentId }: { equipmentId: string }) {
  const [saved, setSaved] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    authedFetch<string[]>("/favorites/ids")
      .then((ids) => active && setSaved(ids.includes(equipmentId)))
      .catch(() => active && setSaved(false));
    return () => {
      active = false;
    };
  }, [equipmentId]);

  const toggle = async () => {
    setBusy(true);
    try {
      const { message } = saved
        ? await sendJson<{ message: string }>(`/favorites/${equipmentId}`, "DELETE")
        : await sendJson<{ message: string }>("/favorites", "POST", { equipmentId });
      setSaved(!saved);
      toast.success(message);
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button variant="outline" size="lg" onClick={toggle} disabled={busy || saved === null} aria-pressed={Boolean(saved)} className="h-11 w-full">
      <Heart className={cn("size-4", saved && "fill-maroon text-maroon")} />
      {saved ? "Saved to favourites" : "Add to favourites"}
    </Button>
  );
}

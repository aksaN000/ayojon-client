"use client";

import { ImagePlus, Link2, Loader2, X } from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { uploadImage } from "@/lib/upload";

export default function PhotoListField({
  value,
  onChange,
  max = 6,
}: {
  value: string[];
  onChange: (next: string[]) => void;
  max?: number;
}) {
  const id = useId();
  const [uploading, setUploading] = useState(0);
  const [link, setLink] = useState("");

  const addLink = () => {
    const url = link.trim();
    if (!/^https?:\/\/\S+$/i.test(url)) {
      toast.error("Paste a full image link starting with http or https");
      return;
    }
    if (value.includes(url)) {
      toast.error("That photo is already added");
      return;
    }
    onChange([...value, url]);
    setLink("");
  };

  const add = async (files: FileList | null) => {
    const list = [...(files ?? [])].slice(0, max - value.length);
    if (list.length === 0) return;
    setUploading(list.length);
    const urls: string[] = [];
    for (const file of list) {
      try {
        urls.push(await uploadImage(file));
      } catch (e) {
        toast.error((e as Error).message);
      } finally {
        setUploading((n) => n - 1);
      }
    }
    onChange([...value, ...urls]);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {value.map((url) => (
          <div key={url} className="relative size-20 overflow-hidden rounded-xl border bg-muted">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt="Condition photo" className="size-full object-cover" />
            <button
              type="button"
              onClick={() => onChange(value.filter((v) => v !== url))}
              className="absolute right-1 top-1 rounded-full bg-black/60 p-0.5 text-white"
              aria-label="Remove photo"
            >
              <X className="size-3" />
            </button>
          </div>
        ))}
        {uploading > 0 &&
          Array.from({ length: uploading }, (_, i) => (
            <div key={`up-${i}`} className="flex size-20 items-center justify-center rounded-xl border bg-muted">
              <Loader2 className="size-5 animate-spin text-muted-foreground" />
            </div>
          ))}
        {value.length + uploading < max && (
          <label
            htmlFor={id}
            className="flex size-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed text-xs text-muted-foreground transition hover:border-primary hover:text-primary"
          >
            <ImagePlus className="size-5" /> Add photo
            <input
              id={id}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              multiple
              className="sr-only"
              onChange={(e) => {
                void add(e.target.files);
                e.target.value = "";
              }}
            />
          </label>
        )}
      </div>
      {value.length + uploading < max && (
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Link2 className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={link}
              onChange={(e) => setLink(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addLink();
                }
              }}
              placeholder="Or paste a photo link"
              aria-label="Photo link"
              className="pl-9"
            />
          </div>
          <Button type="button" variant="outline" onClick={addLink} disabled={!link.trim()}>
            Add link
          </Button>
        </div>
      )}
    </div>
  );
}

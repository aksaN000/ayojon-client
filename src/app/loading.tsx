import { LogoMark } from "@/components/layout/Logo";

export default function Loading() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-5" role="status" aria-label="Loading">
      <LogoMark className="size-14 animate-pulse" />
      <div className="h-1.5 w-44 overflow-hidden rounded-full bg-muted">
        <div className="h-full w-1/2 animate-[loading_1.1s_ease-in-out_infinite] rounded-full bg-turmeric" />
      </div>
      <p className="text-sm text-muted-foreground">Getting your rentals ready...</p>
    </div>
  );
}

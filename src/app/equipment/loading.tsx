import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div role="status" aria-label="Loading equipment">
      <div className="px-2 sm:px-4">
        <div className="mx-auto space-y-3 rounded-[2rem] bg-muted/70 px-4 py-12 sm:px-6 lg:py-16">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-10 w-80 max-w-full" />
          <Skeleton className="h-4 w-[28rem] max-w-full" />
        </div>
      </div>
      <div className="mx-auto grid max-w-7xl 2xl:max-w-[88rem] 3xl:max-w-[104rem] grid-cols-1 gap-6 px-4 pt-10 sm:px-6 xl:grid-cols-[17.5rem_1fr]">
        <Skeleton className="hidden h-[36rem] rounded-[1.4rem] xl:block" />
        <div className="min-w-0 space-y-6">
          <Skeleton className="h-11 w-full rounded-xl" />
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-80 rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

import { cn } from "@/lib/utils";
import { creditFor } from "@/lib/photo-credits";

export default function PhotoCreditLine({ url, className }: { url: string; className?: string }) {
  const credit = creditFor(url);
  if (!credit) return null;
  return (
    <p className={cn("text-xs text-muted-foreground", className)}>
      Photo:{" "}
      <a href={credit.source} target="_blank" rel="noreferrer" className="underline-offset-2 hover:text-foreground hover:underline">
        {credit.author}
      </a>
      {" · "}
      {credit.licenceUrl ? (
        <a href={credit.licenceUrl} target="_blank" rel="noreferrer" className="underline-offset-2 hover:text-foreground hover:underline">
          {credit.licence}
        </a>
      ) : (
        credit.licence
      )}
    </p>
  );
}

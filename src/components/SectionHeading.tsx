import { cn } from "@/lib/utils";

export function Highlight({ children }: { children: React.ReactNode }) {
  return (
    <span className="relative whitespace-nowrap dark:text-turmeric">
      <span aria-hidden="true" className="absolute inset-x-[-0.12em] bottom-[0.08em] -z-10 h-[0.34em] -skew-x-6 rounded-sm bg-turmeric/80 dark:bottom-[0.02em] dark:h-[0.12em] dark:bg-turmeric/70" />
      {children}
    </span>
  );
}

export default function SectionHeading({
  title,
  highlight,
  description,
  align = "left",
  className,
  children,
}: {
  title: string;
  highlight?: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-5",
        align === "center" ? "items-center text-center" : "md:flex-row md:items-end md:justify-between",
        className,
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "flex flex-col items-center")}>
        <h2 className="isolate text-3xl font-bold leading-[1.08] sm:text-[2.6rem]">
          {title}
          {highlight && (
            <>
              {" "}
              <Highlight>{highlight}</Highlight>
            </>
          )}
        </h2>
        {description && <p className="mt-4 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">{description}</p>}
      </div>
      {children}
    </div>
  );
}

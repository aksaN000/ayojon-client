import { cn } from "@/lib/utils";

export function Highlight({ children }: { children: React.ReactNode }) {
  return <span className="text-muted-foreground">{children}</span>;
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

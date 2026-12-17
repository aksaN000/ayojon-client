import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { Highlight } from "./SectionHeading";

export default function PageHeader({
  crumb,
  title,
  highlight,
  description,
  children,
}: {
  crumb: string;
  title: string;
  highlight?: string;
  description?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="px-2 sm:px-4">
      <div className="relative mx-auto max-w-none overflow-hidden rounded-[2rem] bg-muted/70">
        <div className="mx-auto flex max-w-7xl 2xl:max-w-[88rem] 3xl:max-w-[104rem] flex-col gap-8 px-4 py-12 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:py-16">
          <div className="max-w-3xl">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Link href="/" className="hover:text-foreground">
                Home
              </Link>
              <ChevronRight className="size-3.5" />
              <span className="font-medium text-foreground">{crumb}</span>
            </nav>
            <h1 className="isolate mt-4 text-4xl font-bold leading-[1.05] sm:text-5xl">
              {title}
              {highlight && (
                <>
                  {" "}
                  <Highlight>{highlight}</Highlight>
                </>
              )}
            </h1>
            {description && <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">{description}</p>}
          </div>
          {children}
        </div>
      </div>
    </section>
  );
}

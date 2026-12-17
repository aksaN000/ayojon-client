import { ArrowUpRight, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function PageTitle({ title, description, children }: { title: string; description?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-3xl font-bold">{title}</h1>
        {description && <p className="mt-1 text-muted-foreground">{description}</p>}
      </div>
      {children}
    </div>
  );
}

const TONES = {
  info: "bg-primary/12 text-primary",
  success: "bg-success/15 text-success",
  warning: "bg-turmeric/20 text-accent-foreground",
  danger: "bg-destructive/12 text-destructive",
  muted: "bg-muted text-muted-foreground",
} as const;

export function StatusBadge({ tone, children }: { tone: keyof typeof TONES; children: React.ReactNode }) {
  return <Badge className={cn("whitespace-nowrap border-0 font-medium", TONES[tone])}>{children}</Badge>;
}

export function StatCard({ icon: Icon, label, value, hint, href }: { icon: LucideIcon; label: string; value: string; hint?: string; href?: string }) {
  const body = (
    <div className={cn("h-full rounded-2xl border bg-card p-5", href && "transition group-hover:border-turmeric/60 group-hover:bg-accent/40")}>
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{label}</p>
        <span className="flex size-9 items-center justify-center rounded-lg bg-secondary text-primary">
          <Icon className="size-4.5" />
        </span>
      </div>
      <p className="mt-3 font-heading text-3xl font-bold">{value}</p>
      {hint && (
        <p className="mt-1 flex items-center justify-between gap-2 text-xs text-muted-foreground">
          {hint}
          {href && <ArrowUpRight className="size-3.5 shrink-0 opacity-0 transition group-hover:opacity-100" />}
        </p>
      )}
    </div>
  );
  if (!href) return body;
  return (
    <Link href={href} className="group block rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
      {body}
    </Link>
  );
}

export function TableCard({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("overflow-hidden rounded-2xl border bg-card", className)}>{children}</div>;
}

export function EmptyState({ icon: Icon, title, text, children }: { icon: LucideIcon; title: string; text: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed p-12 text-center">
      <Icon className="size-10 text-muted-foreground" />
      <p className="mt-4 text-lg font-medium">{title}</p>
      <p className="mt-1 max-w-md text-muted-foreground">{text}</p>
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}

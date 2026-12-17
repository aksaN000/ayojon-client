import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn("size-9", className)} aria-hidden="true">
      <rect width="40" height="40" rx="11" className="fill-primary" />
      <path d="M20 8 L33 20 H7 Z" className="fill-turmeric" />
      <path
        d="M7 20 q3.25 3 6.5 0 q3.25 3 6.5 0 q3.25 3 6.5 0 q3.25 3 6.5 0"
        fill="none"
        className="stroke-turmeric"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path d="M11 23 V31 M29 23 V31" className="stroke-primary-foreground" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="20" cy="8" r="1.8" className="fill-maroon" />
    </svg>
  );
}

export default function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2.5", className)} aria-label="Ayojon home">
      <LogoMark />
      <span className="font-heading text-xl font-bold tracking-tight">Ayojon</span>
    </Link>
  );
}

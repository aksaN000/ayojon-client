import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("size-8", className)} aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 13 L16 4 L29 13" stroke="currentColor" strokeWidth="2.6" />
      <path d="M3 13 q3.25 4.5 6.5 0 q3.25 4.5 6.5 0 q3.25 4.5 6.5 0 q3.25 4.5 6.5 0" className="stroke-turmeric" strokeWidth="2.6" />
      <path d="M6 18 V28 M26 18 V28" stroke="currentColor" strokeWidth="2.6" />
      <circle cx="16" cy="23" r="2.4" className="fill-maroon" />
    </svg>
  );
}

export default function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2", className)} aria-label="Ayojon home">
      <LogoMark />
      <span className="font-heading text-[1.45rem] font-extrabold leading-none tracking-tight">ayojon</span>
    </Link>
  );
}

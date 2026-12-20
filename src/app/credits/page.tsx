import { ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import PageHeader from "@/components/PageHeader";
import { PHOTO_CREDITS } from "@/lib/photo-credits";

export const metadata: Metadata = {
  title: "Photo credits",
  description: "Authors and licences of the photos used on Ayojon.",
};

export default function CreditsPage() {
  return (
    <>
      <PageHeader
        crumb="Photo credits"
        title="Photo"
        highlight="credits"
        description="Ayojon is a demo, so the equipment and page photos come from photographers who share their work under open licences. Thank you to each of them."
      />
      <div className="mx-auto max-w-7xl 2xl:max-w-[88rem] 3xl:max-w-[104rem] px-4 pt-12 sm:px-6">
        {PHOTO_CREDITS.length === 0 ? (
          <p className="rounded-2xl border border-dashed p-10 text-center text-muted-foreground">Photo credits will appear here.</p>
        ) : (
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PHOTO_CREDITS.map((credit) => (
              <li key={credit.path} className="flex min-w-0 gap-4 rounded-[1.2rem] border bg-card p-3">
                <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-muted">
                  <Image src={credit.path} alt={credit.subject} fill sizes="80px" className="object-cover" />
                </div>
                <div className="min-w-0 flex-1 text-sm">
                  <p className="truncate font-semibold">{credit.subject}</p>
                  <p className="mt-0.5 truncate text-muted-foreground">by {credit.author}</p>
                  <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                    {credit.licenceUrl ? (
                      <a href={credit.licenceUrl} target="_blank" rel="noreferrer" className="rounded-full bg-muted px-2 py-0.5 hover:bg-turmeric/25">
                        {credit.licence}
                      </a>
                    ) : (
                      <span className="rounded-full bg-muted px-2 py-0.5">{credit.licence}</span>
                    )}
                    <a href={credit.source} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-muted-foreground hover:text-foreground">
                      Source <ExternalLink className="size-3" />
                    </a>
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

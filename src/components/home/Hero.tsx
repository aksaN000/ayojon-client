"use client";

import { motion, useReducedMotion } from "framer-motion";
import { MapPin, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Garland from "@/components/layout/Garland";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DISTRICTS } from "@/lib/districts";
import { perUnit, taka } from "@/lib/format";
import { imageSrc } from "@/lib/images";
import type { Equipment } from "@/lib/types";

const QUICK = [
  { label: "Chairs", search: "chair" },
  { label: "Generator", search: "generator" },
  { label: "Camera", search: "camera" },
  { label: "Excavator", search: "excavator" },
  { label: "Hospital bed", search: "hospital bed" },
  { label: "Camping tent", search: "tent" },
];

const ANYWHERE = "anywhere";

type Stats = { listings: number; owners: number; rentals: number };

function Showcase({ items }: { items: Equipment[] }) {
  if (items.length === 0) return null;
  const loop = [...items, ...items];
  return (
    <div className="relative mt-16 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
      <div className="flex w-max animate-marquee gap-4 hover:[animation-play-state:paused]" style={{ "--marquee-duration": `${items.length * 5}s` } as React.CSSProperties}>
        {loop.map((item, i) => (
          <Link
            key={`${item._id}-${i}`}
            href={`/equipment/${item._id}`}
            aria-hidden={i >= items.length}
            tabIndex={i >= items.length ? -1 : undefined}
            className="group w-56 shrink-0 rounded-2xl border border-white/10 bg-white/[0.06] p-2 text-left backdrop-blur transition hover:border-turmeric/60 hover:bg-white/10"
          >
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-white/5">
              <Image src={imageSrc(item.image)} alt={item.name} fill sizes="224px" className="object-cover transition duration-500 group-hover:scale-105" />
            </div>
            <div className="px-1.5 pb-1 pt-2.5">
              <p className="truncate text-sm font-medium text-white">{item.name}</p>
              <p className="mt-0.5 text-sm text-white/60">
                <span className="font-semibold text-turmeric">{taka(item.rentalPrice)}</span> {perUnit(item.rentalType)}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default function Hero({ stats, showcase }: { stats: Stats; showcase: Equipment[] }) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const [query, setQuery] = useState("");
  const [district, setDistrict] = useState(ANYWHERE);
  const fade = (delay: number) =>
    reduce ? {} : { initial: { opacity: 0, y: 22 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] as const } };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("search", query.trim());
    if (district !== ANYWHERE) params.set("district", district);
    router.push(`/equipment${params.size ? `?${params.toString()}` : ""}`);
  };

  return (
    <section className="px-2 sm:px-4">
      <div className="relative isolate mx-auto max-w-none overflow-hidden rounded-[2rem] bg-[#121418] text-white dark:ring-1 dark:ring-white/10">
        <motion.div className="absolute inset-0 -z-10" {...(reduce ? {} : { initial: { scale: 1.1 }, animate: { scale: 1 }, transition: { duration: 1.8, ease: "easeOut" } })}>
          <Image src="/images/hero.jpg" alt="Equipment set up for an evening event" fill priority sizes="100vw" className="object-cover opacity-35" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,179,26,0.22),transparent_55%),linear-gradient(to_bottom,rgba(18,20,24,0.55),#121418_88%)]" />
        </motion.div>
        <Garland className="absolute inset-x-0 top-0 text-white" />

        <div className="mx-auto max-w-5xl px-4 pt-24 text-center sm:px-6 lg:pt-28">
          <motion.p {...fade(0)} className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3.5 py-1.5 text-sm text-white/85 backdrop-blur">
            <span className="size-1.5 rounded-full bg-turmeric" /> Equipment rental marketplace for Bangladesh
          </motion.p>
          <motion.h1 {...fade(0.1)} className="mt-7 text-[2.6rem] font-bold leading-[1.02] sm:text-6xl lg:text-[3.9rem]">
            Rent the gear you need,
            <span className="block text-turmeric">for exactly the days you need it.</span>
          </motion.h1>
          <motion.p {...fade(0.2)} className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-white/75">
            Chairs for a wedding, a generator for load-shedding, an excavator by the hour or a hospital bed for care at home. Rent from verified
            owners by the hour, day, week or month, see live stock for your dates and get your deposit back on return.
          </motion.p>

          <motion.form
            {...fade(0.3)}
            onSubmit={submit}
            className="mx-auto mt-9 grid grid-cols-1 max-w-3xl gap-1 rounded-2xl bg-white p-1.5 text-left text-[#16181d] shadow-[0_30px_80px_-20px_rgba(255,179,26,0.35)] sm:grid-cols-[1.5fr_1fr_auto]"
          >
            <label className="flex flex-col rounded-xl px-4 py-2 transition focus-within:bg-[#f3f3ef] hover:bg-[#f3f3ef]">
              <span className="text-xs font-semibold">What do you want to rent?</span>
              <span className="flex items-center gap-2">
                <Search className="size-4 shrink-0 text-[#61656e]" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Chairs, generator, camera..."
                  className="h-7 w-full bg-transparent text-[15px] outline-none placeholder:text-[#8a8f98]"
                />
              </span>
            </label>
            <div className="flex flex-col rounded-xl px-4 py-2 transition hover:bg-[#f3f3ef] sm:border-l sm:border-[#e7e6e1]">
              <span className="text-xs font-semibold">Where</span>
              <Select value={district} onValueChange={setDistrict}>
                <SelectTrigger
                  aria-label="District"
                  className="h-7 w-full border-0 bg-transparent p-0 text-left text-[15px] *:data-[slot=select-value]:flex-1 text-[#16181d] shadow-none focus-visible:ring-0 dark:bg-transparent dark:hover:bg-transparent [&_svg]:text-[#61656e]"
                >
                  <MapPin className="size-4" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="max-h-72">
                  <SelectItem value={ANYWHERE}>Anywhere in Bangladesh</SelectItem>
                  {DISTRICTS.map((name) => (
                    <SelectItem key={name} value={name}>
                      {name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" size="lg" className="h-auto min-h-12 rounded-xl bg-turmeric px-6 text-[15px] font-semibold text-turmeric-foreground hover:bg-turmeric/90">
              <Search /> Search
            </Button>
          </motion.form>

          <motion.div {...fade(0.4)} className="mt-5 flex flex-wrap justify-center gap-2">
            <span className="py-1 text-sm text-white/55">Popular rentals:</span>
            {QUICK.map(({ label, search }) => (
              <Link
                key={label}
                href={`/equipment?search=${encodeURIComponent(search)}`}
                className="rounded-full border border-white/15 px-3 py-1 text-sm text-white/80 transition hover:border-turmeric hover:text-white"
              >
                {label}
              </Link>
            ))}
          </motion.div>

          <motion.dl {...fade(0.5)} className="mx-auto mt-12 flex max-w-xl justify-center divide-x divide-white/15">
            {[
              { value: stats.listings, label: "items for rent" },
              { value: stats.owners, label: "verified owners" },
              { value: stats.rentals, label: "rentals completed" },
            ].map(({ value, label }) => (
              <div key={label} className="flex-1 px-4">
                <dd className="font-heading text-3xl font-bold">{value.toLocaleString("en-IN")}</dd>
                <dt className="mt-0.5 text-sm text-white/60">{label}</dt>
              </div>
            ))}
          </motion.dl>
        </div>

        <motion.div {...fade(0.6)} className="pb-10">
          <Showcase items={showcase} />
        </motion.div>
      </div>
    </section>
  );
}

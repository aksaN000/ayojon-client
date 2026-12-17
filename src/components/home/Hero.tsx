"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, BadgeCheck, CalendarCheck2, Search, ShieldCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const QUICK = ["Chairs", "Shamiana", "Generator", "Sound system", "Camera", "Fairy lights"];

export default function Hero({ stats }: { stats: { listings: number; owners: number; rentals: number } }) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const [query, setQuery] = useState("");
  const fade = (delay: number) => (reduce ? {} : { initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] as const } });

  return (
    <section className="relative isolate overflow-hidden">
      <motion.div
        className="absolute inset-0 -z-10"
        {...(reduce ? {} : { initial: { scale: 1.08 }, animate: { scale: 1 }, transition: { duration: 1.6, ease: "easeOut" } })}
      >
        <Image src="/images/hero.jpg" alt="" fill priority sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#06171a]/95 via-[#06171a]/75 to-[#06171a]/30" />
      </motion.div>

      <div className="mx-auto max-w-7xl px-4 pb-20 pt-20 sm:px-6 lg:pb-28 lg:pt-28">
        <div className="max-w-2xl text-white">
          <motion.p {...fade(0)} className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm backdrop-blur">
            <span className="size-2 rounded-full bg-[#f2a516]" /> Event and equipment rental across Bangladesh
          </motion.p>
          <motion.h1 {...fade(0.1)} className="mt-6 text-4xl font-bold leading-[1.1] sm:text-5xl lg:text-6xl">
            Book your event gear <span className="text-[#f2a516]">without the 50% advance gamble.</span>
          </motion.h1>
          <motion.p {...fade(0.2)} className="mt-5 text-lg leading-relaxed text-white/80">
            Chairs, shamiana, sound, lights and generators from verified owners. See live stock for your dates, pay the full price
            up front, and get your deposit back after you return the gear.
          </motion.p>

          <motion.form
            {...fade(0.3)}
            onSubmit={(e) => {
              e.preventDefault();
              router.push(query.trim() ? `/equipment?search=${encodeURIComponent(query.trim())}` : "/equipment");
            }}
            className="mt-8 flex flex-col gap-2 rounded-2xl bg-white p-2 shadow-2xl sm:flex-row"
          >
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#5a6a6d]" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="What do you need? e.g. 200 chairs, generator"
                aria-label="Search equipment"
                className="h-12 border-0 bg-transparent pl-10 text-base text-[#14262b] shadow-none placeholder:text-[#5a6a6d] focus-visible:ring-0 dark:bg-transparent"
              />
            </div>
            <Button type="submit" size="lg" className="h-12 bg-[#0f4c57] px-6 text-white hover:bg-[#0f4c57]/90">
              Search equipment <ArrowRight />
            </Button>
          </motion.form>

          <motion.div {...fade(0.4)} className="mt-4 flex flex-wrap gap-2">
            {QUICK.map((term) => (
              <Link
                key={term}
                href={`/equipment?search=${encodeURIComponent(term === "Sound system" ? "sound" : term)}`}
                className="rounded-full border border-white/25 px-3 py-1 text-sm text-white/85 transition hover:border-[#f2a516] hover:text-white"
              >
                {term}
              </Link>
            ))}
          </motion.div>
        </div>

        <motion.dl {...fade(0.5)} className="mt-14 grid max-w-3xl grid-cols-1 gap-3 text-white sm:grid-cols-3">
          {[
            { icon: CalendarCheck2, value: stats.listings, label: "listings with live stock" },
            { icon: BadgeCheck, value: stats.owners, label: "verified owners" },
            { icon: ShieldCheck, value: stats.rentals, label: "rentals completed" },
          ].map(({ icon: Icon, value, label }) => (
            <div key={label} className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/8 p-4 backdrop-blur">
              <Icon className="size-6 text-[#f2a516]" />
              <div>
                <dd className="font-heading text-2xl font-bold">{value.toLocaleString("en-IN")}</dd>
                <dt className="text-sm text-white/70">{label}</dt>
              </div>
            </div>
          ))}
        </motion.dl>
      </div>
    </section>
  );
}

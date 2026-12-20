import { ArrowRight, CreditCard, MapPin, MessageSquare } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import Garland from "./Garland";
import { LogoMark } from "./Logo";
import { FacebookLogo, GitHubLogo, LinkedInLogo, XLogo } from "./SocialIcons";
import { getSite, siteNote } from "@/lib/site";

const COLUMNS = [
  {
    title: "Explore",
    links: [
      { href: "/equipment", label: "All equipment" },
      { href: "/equipment?category=Event+Equipment", label: "Event equipment" },
      { href: "/equipment?category=Power+%26+Generators", label: "Generators" },
      { href: "/how-it-works", label: "How it works" },
      { href: "/credits", label: "Photo credits" },
      { href: "/terms", label: "Terms and privacy" },
    ],
  },
  {
    title: "For owners",
    links: [
      { href: "/register?type=owner", label: "List your equipment" },
      { href: "/dashboard", label: "Owner dashboard" },
      { href: "/how-it-works#owners", label: "Deposits and handover" },
      { href: "/about", label: "About Ayojon" },
    ],
  },
];

const SOCIALS = [
  { href: "https://www.facebook.com", label: "Facebook", Icon: FacebookLogo },
  { href: "https://x.com", label: "X", Icon: XLogo },
  { href: "https://www.linkedin.com", label: "LinkedIn", Icon: LinkedInLogo },
  { href: "https://github.com/aksaN000", label: "GitHub", Icon: GitHubLogo },
];

export default async function Footer() {
  const note = siteNote(await getSite());
  return (
    <footer className="mt-28 px-2 pb-2 sm:px-4 sm:pb-4 print:hidden">
      <div className="relative isolate mx-auto max-w-none overflow-hidden rounded-[2rem] bg-[#121418] text-white/70 dark:ring-1 dark:ring-white/10">
        <Garland className="absolute inset-x-0 top-0 text-white opacity-70" />
        <p
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-32 -z-10 hidden select-none sm:block text-center font-heading text-[21vw] font-extrabold leading-[0.8] tracking-tighter text-white/[0.04] sm:text-[19vw] lg:bottom-12 lg:text-[17rem] 3xl:text-[21rem]"
        >
          ayojon
        </p>
        <div className="mx-auto max-w-7xl 2xl:max-w-[88rem] 3xl:max-w-[104rem] px-4 pt-20 sm:px-6">
          <div className="flex flex-col gap-6 border-b border-white/10 pb-12 md:flex-row md:items-end md:justify-between">
            <h2 className="max-w-xl text-4xl font-bold leading-[1.05] text-white sm:text-5xl">
              Need it for a day? <span className="text-turmeric">Rent it.</span>
            </h2>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg" className="h-12 rounded-xl bg-turmeric px-6 text-turmeric-foreground hover:bg-turmeric/90">
                <Link href="/equipment">
                  Browse rentals <ArrowRight />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 rounded-xl border-white/20 bg-transparent px-6 text-white hover:bg-white/10 hover:text-white dark:bg-transparent">
                <Link href="/register?type=owner">Rent out your gear</Link>
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-10 py-12 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
            <div>
              <Link href="/" className="flex items-center gap-2 text-white">
                <LogoMark />
                <span className="font-heading text-[1.45rem] font-extrabold leading-none tracking-tight">ayojon</span>
              </Link>
              <p className="mt-4 max-w-xs text-sm leading-relaxed">
                Equipment rental from verified owners across Bangladesh. Live stock, fixed prices and refundable deposits, so every rental is a
                sure thing.
              </p>
              <div className="mt-6 flex gap-2">
                {SOCIALS.map(({ href, label, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={label}
                    className="flex size-9 items-center justify-center rounded-full border border-white/15 text-white transition hover:border-turmeric hover:bg-turmeric hover:text-turmeric-foreground"
                  >
                    <Icon className="size-4" />
                  </a>
                ))}
              </div>
            </div>

            {COLUMNS.map((column) => (
              <div key={column.title}>
                <h3 className="font-semibold text-white">{column.title}</h3>
                <ul className="mt-4 space-y-2.5 text-sm">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link href={link.href} className="transition hover:text-turmeric">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <div>
              <h3 className="font-semibold text-white">Contact us</h3>
              <ul className="mt-4 space-y-3 text-sm">
                <li className="flex items-center gap-2">
                  <MapPin className="size-4 shrink-0 text-turmeric" /> Dhaka, Bangladesh
                </li>
                <li>
                  <a
                    href="https://github.com/aksaN000/ayojon-client/issues"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 transition hover:text-turmeric"
                  >
                    <MessageSquare className="size-4 shrink-0 text-turmeric" /> Suggest a feature or report a bug
                  </a>
                </li>
                <li className="flex items-center gap-2">
                  <CreditCard className="size-4 shrink-0 text-turmeric" /> Secure payments with Stripe
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-7xl 2xl:max-w-[88rem] 3xl:max-w-[104rem] flex-col gap-2 px-4 py-5 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p>&copy; {new Date().getFullYear()} Ayojon. Made in Dhaka.</p>
            {note && <p>{note}</p>}
          </div>
        </div>
      </div>
    </footer>
  );
}

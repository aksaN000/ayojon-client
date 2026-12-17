import { CreditCard, MapPin, MessageSquare, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { LogoMark } from "./Logo";
import { FacebookLogo, GitHubLogo, LinkedInLogo, XLogo } from "./SocialIcons";

const COLUMNS = [
  {
    title: "Explore",
    links: [
      { href: "/equipment", label: "All equipment" },
      { href: "/equipment?category=Event+Equipment", label: "Event equipment" },
      { href: "/equipment?category=Power+%26+Generators", label: "Generators" },
      { href: "/how-it-works", label: "How it works" },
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

export default function Footer() {
  return (
    <footer className="mt-24 bg-[#0b2a30] text-[#d7e6e5] print:hidden">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <Link href="/" className="flex items-center gap-2.5 text-white">
            <LogoMark />
            <span className="font-heading text-xl font-bold">Ayojon</span>
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#a9c2c1]">
            Rent event gear and equipment from verified owners across Bangladesh. Live stock, fixed prices and refundable
            deposits, so every booking is a sure thing.
          </p>
          <div className="mt-6 flex gap-2">
            {SOCIALS.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="flex size-9 items-center justify-center rounded-lg bg-white/8 text-white transition hover:bg-[#f2a516] hover:text-[#2a1c00]"
              >
                <Icon className="size-4" />
              </a>
            ))}
          </div>
        </div>

        {COLUMNS.map((column) => (
          <div key={column.title}>
            <h2 className="text-sm font-semibold uppercase tracking-widest text-[#f2a516]">{column.title}</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-[#c4d7d6] transition hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-widest text-[#f2a516]">Get in touch</h2>
          <ul className="mt-4 space-y-3 text-sm text-[#c4d7d6]">
            <li className="flex items-center gap-2">
              <MapPin className="size-4 shrink-0" /> Dhaka, Bangladesh
            </li>
            <li>
              <a
                href="https://github.com/aksaN000/ayojon-client/issues"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 transition hover:text-white"
              >
                <MessageSquare className="size-4 shrink-0" /> Suggest a feature or report a bug
              </a>
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck className="size-4 shrink-0" /> Owners verified by document check
            </li>
            <li className="flex items-center gap-2">
              <CreditCard className="size-4 shrink-0" /> Secure payments with Stripe
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-[#8fabaa] sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>&copy; {new Date().getFullYear()} Ayojon. Made in Dhaka.</p>
          <p>Prices in Bangladeshi taka (৳). Payments run in Stripe test mode for this demo.</p>
        </div>
      </div>
    </footer>
  );
}

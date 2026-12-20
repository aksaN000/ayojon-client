import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import { getSite, siteNote } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms and privacy",
  description: "The rules for renting on Ayojon and how your information is used.",
};

const SECTIONS = [
  {
    id: "renting",
    title: "Renting",
    items: [
      "Anyone with an account can book approved equipment. Your dates are held for 30 minutes while you pay by card through Stripe. If the payment does not finish, the hold ends and the stock is free again.",
      "Each booking shows the full price before you pay: the rental, any delivery or setup fee, and a refundable deposit.",
      "You get a pickup code and a return code. Give them to the owner only when the equipment is handed to you and when you hand it back.",
      "Cancelling follows the policy on the listing. Flexible: full rental refund up to 24 hours before the start, half after that. Moderate: full refund up to 5 days before, half up to 24 hours before, none after. Strict: half refund up to 7 days before, none after. Fees and the deposit are always refunded when you cancel before the start.",
    ],
  },
  {
    id: "owners",
    title: "Listing equipment",
    items: [
      "Owners list only equipment they own and can hand over in the condition described. Every new or edited listing is reviewed by an admin before it goes live.",
      "Owners record the handover and the return with the customer's codes and photos of the condition.",
      "If something comes back damaged, the owner can claim part of the deposit within the rules shown at return. The customer has 48 hours to accept or dispute the claim, and an admin decides disputes.",
      "Owners who do not hand over booked equipment have the booking cancelled with a full refund to the customer.",
    ],
  },
  {
    id: "privacy",
    title: "Privacy",
    items: [
      "We keep your name, email address and profile photo to run your account. If you sign in with Google, we receive only your name, email address and photo from Google.",
      "The phone number and address you enter for a booking are shared with the owner of that booking so they can deliver or hand over the equipment. They are not shown to anyone else.",
      "Card details go straight to Stripe. Ayojon never sees or stores your card number.",
      "Documents owners upload for the verified badge are seen only by admins.",
      "We do not sell your information or use it for advertising. It is used only to run bookings, payments and support on Ayojon.",
    ],
  },
  {
    id: "project",
    title: "About this project",
    items: [
      "To ask about your data or have your account removed, contact the team through the GitHub link at the bottom of every page.",
    ],
  },
];

export default async function TermsPage() {
  const note = siteNote(await getSite());
  const sections = SECTIONS.map((section) =>
    section.id === "project" && note ? { ...section, items: [`Ayojon is a student portfolio project. ${note}`, ...section.items] } : section,
  );
  return (
    <>
      <PageHeader crumb="Terms and privacy" title="Terms and" highlight="privacy" description="The short rules for renting and listing on Ayojon, and how your information is used." />
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        {sections.map((section) => (
          <section key={section.id} id={section.id} className="mb-12 scroll-mt-24">
            <h2 className="text-2xl font-bold">{section.title}</h2>
            <ul className="mt-4 list-disc space-y-3 pl-5 leading-relaxed text-muted-foreground">
              {section.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}

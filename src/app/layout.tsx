import type { Metadata } from "next";
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import { Suspense } from "react";
import WelcomeToast from "@/components/auth/WelcomeToast";
import Footer from "@/components/layout/Footer";
import HideOnDashboard from "@/components/layout/HideOnDashboard";
import Navbar from "@/components/layout/Navbar";
import Providers from "@/components/Providers";
import { getSite } from "@/lib/site";
import "./globals.css";

const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"] });
const instrument = Instrument_Sans({ variable: "--font-instrument", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Ayojon | Equipment rental in Bangladesh", template: "%s | Ayojon" },
  description:
    "Rent event gear, generators, cameras, tools, vehicles, medical equipment and more from verified owners in Bangladesh, by the hour, day, week or month. Live stock, fixed prices and refundable deposits.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const site = await getSite();
  return (
    <html lang="en" suppressHydrationWarning className={`${bricolage.variable} ${instrument.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <Providers site={site}>
          <Navbar />
          <main className="flex-1">{children}</main>
          <HideOnDashboard>
            <Footer />
          </HideOnDashboard>
          <Suspense fallback={null}>
            <WelcomeToast />
          </Suspense>
        </Providers>
      </body>
    </html>
  );
}

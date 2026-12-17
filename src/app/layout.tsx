import type { Metadata } from "next";
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import { Suspense } from "react";
import WelcomeToast from "@/components/auth/WelcomeToast";
import Footer from "@/components/layout/Footer";
import HideOnDashboard from "@/components/layout/HideOnDashboard";
import Navbar from "@/components/layout/Navbar";
import Providers from "@/components/Providers";
import "./globals.css";

const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"] });
const instrument = Instrument_Sans({ variable: "--font-instrument", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Ayojon | Event and equipment rental in Bangladesh", template: "%s | Ayojon" },
  description:
    "Rent chairs, shamiana, sound, lights, generators and more from verified owners in Bangladesh. Live stock, fixed prices and refundable deposits.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${bricolage.variable} ${instrument.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <Providers>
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

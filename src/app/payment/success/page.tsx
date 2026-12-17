import type { Metadata } from "next";
import PaymentResult from "@/components/booking/PaymentResult";

export const metadata: Metadata = { title: "Payment successful" };

export default async function PaymentSuccessPage({ searchParams }: PageProps<"/payment/success">) {
  const { session_id } = await searchParams;
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      <PaymentResult sessionId={typeof session_id === "string" ? session_id : null} />
    </div>
  );
}

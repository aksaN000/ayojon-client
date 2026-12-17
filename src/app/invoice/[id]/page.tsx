import type { Metadata } from "next";
import Invoice from "@/components/booking/Invoice";

export const metadata: Metadata = { title: "Invoice", robots: { index: false } };

export default async function InvoicePage({ params }: PageProps<"/invoice/[id]">) {
  const { id } = await params;
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 print:max-w-none print:p-0">
      <Invoice id={id} />
    </div>
  );
}

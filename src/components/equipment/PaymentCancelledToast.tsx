"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef } from "react";
import { toast } from "sonner";

function Inner() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const shown = useRef(false);

  useEffect(() => {
    if (params.get("payment") !== "cancelled" || shown.current) return;
    shown.current = true;
    toast.info("Payment cancelled. Your items were not booked, and the hold will be released.");
    router.replace(pathname, { scroll: false });
  }, [params, pathname, router]);

  return null;
}

export default function PaymentCancelledToast() {
  return (
    <Suspense fallback={null}>
      <Inner />
    </Suspense>
  );
}

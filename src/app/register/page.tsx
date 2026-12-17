import type { Metadata } from "next";
import { Suspense } from "react";
import AuthShell from "@/components/auth/AuthShell";
import RegisterForm from "@/components/auth/RegisterForm";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Create an account" };

export default function RegisterPage() {
  return (
    <AuthShell title="Create your account" subtitle="Rent what you need for your next occasion, or list your own equipment.">
      <Suspense fallback={<Skeleton className="h-[40rem] w-full rounded-2xl" />}>
        <RegisterForm />
      </Suspense>
    </AuthShell>
  );
}

"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Store, UserRound } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import TextField from "@/components/forms/TextField";
import { Button } from "@/components/ui/button";
import { FieldGroup, FieldSeparator } from "@/components/ui/field";
import { signIn } from "@/lib/auth-client";
import { authErrorMessage, DEMO_ACCOUNTS } from "@/lib/auth-errors";
import { loginSchema } from "@/lib/schemas";
import { clearApiToken } from "@/lib/use-api";
import { withWelcome } from "@/lib/welcome";
import GoogleButton from "./GoogleButton";
import { useSite } from "@/components/SiteContext";

type Values = z.infer<typeof loginSchema>;

export default function LoginForm() {
  const site = useSite();
  const redirect = useSearchParams().get("redirect");
  const destination = redirect?.startsWith("/") && !redirect.startsWith("//") && !redirect.startsWith("/\\") ? redirect : "/";
  const [demoLoading, setDemoLoading] = useState<string | null>(null);

  const form = useForm<Values>({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "" } });

  useEffect(() => {
    if (redirect) toast.info("Please log in to continue", { id: "login-required" });
  }, [redirect]);

  const login = async (values: Values) => {
    const { error } = await signIn.email(values);
    if (error) {
      toast.error(authErrorMessage(error, "Login failed. Please try again."));
      return false;
    }
    clearApiToken();
    // A full page load, so routes cached while logged out (which redirect to login) are not reused.
    window.location.assign(withWelcome(destination, "back"));
    return true;
  };

  const loginAsDemo = async (key: keyof typeof DEMO_ACCOUNTS) => {
    setDemoLoading(key);
    const { email, password } = DEMO_ACCOUNTS[key];
    if (!(await login({ email, password }))) setDemoLoading(null);
  };

  return (
    <div className="space-y-6">
      <form onSubmit={form.handleSubmit(login, () => toast.error("Please fix the highlighted fields"))} noValidate>
        <FieldGroup>
          <TextField control={form.control} name="email" label="Email" type="email" placeholder="you@example.com" autoComplete="email" />
          <TextField control={form.control} name="password" label="Password" type="password" placeholder="Your password" autoComplete="current-password" />
          <Button type="submit" className="h-11 w-full" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? "Logging in..." : "Login"}
          </Button>
        </FieldGroup>
      </form>

      <div className="flex flex-col gap-4">
        <FieldSeparator className="my-0">or</FieldSeparator>
        <GoogleButton callbackURL={destination} />
      </div>

      {site.mode === "demo" && (
      <div className="rounded-2xl border border-dashed bg-muted/50 p-4">
        <p className="text-sm font-medium">Just looking around? Use a demo account</p>
        <p className="mt-1 text-xs text-muted-foreground">Demo data resets every night at 2 am Dhaka time.</p>
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <Button variant="secondary" disabled={demoLoading !== null} onClick={() => loginAsDemo("customer")}>
            <UserRound /> {demoLoading === "customer" ? "Opening..." : DEMO_ACCOUNTS.customer.label}
          </Button>
          <Button variant="secondary" disabled={demoLoading !== null} onClick={() => loginAsDemo("owner")}>
            <Store /> {demoLoading === "owner" ? "Opening..." : DEMO_ACCOUNTS.owner.label}
          </Button>
        </div>
      </div>
      )}

      <p className="text-center text-sm text-muted-foreground">
        New to Ayojon?{" "}
        <Link
          href={redirect ? `/register?redirect=${encodeURIComponent(redirect)}` : "/register"}
          className="font-semibold text-primary hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}

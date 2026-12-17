"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { PackageSearch, Store } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import ImageField from "@/components/forms/ImageField";
import TextField from "@/components/forms/TextField";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel, FieldSeparator } from "@/components/ui/field";
import { signUp } from "@/lib/auth-client";
import { authErrorMessage } from "@/lib/auth-errors";
import { registerSchema } from "@/lib/schemas";
import { clearApiToken } from "@/lib/use-api";
import { cn } from "@/lib/utils";
import GoogleButton from "./GoogleButton";

type Values = z.infer<typeof registerSchema>;

const TYPES = [
  { value: "customer", title: "I want to rent", text: "Rent equipment for events, work and home", icon: PackageSearch },
  { value: "owner", title: "I want to list equipment", text: "Rent out gear you own and get paid", icon: Store },
] as const;

export default function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const redirect = params.get("redirect");
  const destination = redirect?.startsWith("/") && !redirect.startsWith("//") && !redirect.startsWith("/\\") ? redirect : "/";

  const form = useForm<Values>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", photoURL: "", password: "", accountType: params.get("type") === "owner" ? "owner" : "customer" },
  });

  const onSubmit = async ({ name, email, photoURL, password, accountType }: Values) => {
    const { error } = await signUp.email({ name, email, password, image: photoURL, accountType });
    if (error) {
      toast.error(authErrorMessage(error, "Could not create your account. Please try again."));
      return;
    }
    clearApiToken();
    toast.success(`Welcome to Ayojon, ${name.split(" ")[0]}! Your account is ready.`);
    router.push(accountType === "owner" ? "/dashboard" : destination);
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <form onSubmit={form.handleSubmit(onSubmit, () => toast.error("Please fix the highlighted fields"))} noValidate>
        <FieldGroup>
          <Controller
            control={form.control}
            name="accountType"
            render={({ field }) => (
              <Field>
                <FieldLabel>Account type</FieldLabel>
                <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Account type">
                  {TYPES.map(({ value, title, text, icon: Icon }) => (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={field.value === value}
                      onClick={() => field.onChange(value)}
                      className={cn(
                        "rounded-xl border p-3 text-left transition",
                        field.value === value ? "border-primary bg-secondary ring-2 ring-primary/20" : "hover:border-foreground/30",
                      )}
                    >
                      <Icon className="size-5 text-primary" />
                      <p className="mt-2 text-sm font-semibold">{title}</p>
                      <p className="text-xs text-muted-foreground">{text}</p>
                    </button>
                  ))}
                </div>
              </Field>
            )}
          />
          <TextField control={form.control} name="name" label="Full name" placeholder="e.g. Tanvir Ahmed" autoComplete="name" />
          <TextField control={form.control} name="email" label="Email" type="email" placeholder="you@example.com" autoComplete="email" />
          <ImageField control={form.control} name="photoURL" label="Profile photo" round description="Upload a photo or paste a link to one" />
          <TextField
            control={form.control}
            name="password"
            label="Password"
            type="password"
            placeholder="Create a password"
            autoComplete="new-password"
            description="At least 6 characters, with an uppercase and a lowercase letter"
          />
          <Button type="submit" className="h-11 w-full" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? "Creating account..." : "Create account"}
          </Button>
        </FieldGroup>
      </form>

      <div className="flex flex-col gap-4">
        <FieldSeparator className="my-0">or</FieldSeparator>
        <GoogleButton callbackURL={destination} />
      </div>
      <p className="text-center text-xs text-muted-foreground">Google sign-ups start as customer accounts.</p>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href={redirect ? `/login?redirect=${encodeURIComponent(redirect)}` : "/login"}
          className="font-semibold text-primary hover:underline"
        >
          Log in
        </Link>
      </p>
    </div>
  );
}

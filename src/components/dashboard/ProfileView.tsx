"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { BadgeCheck, CalendarDays, Clock, Mail, ShieldAlert, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import ImageField from "@/components/forms/ImageField";
import TextField from "@/components/forms/TextField";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { authClient } from "@/lib/auth-client";
import { formatDay } from "@/lib/format";
import type { Profile } from "@/lib/types";
import { sendJson } from "@/lib/use-api";
import { useApiData } from "@/lib/use-api-data";
import { initials } from "@/lib/utils";

const schema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60, "Name is too long"),
  image: z.url("Upload a photo or paste a valid link"),
  phone: z
    .string()
    .trim()
    .regex(/^(?:(?:\+?88)?01[3-9]\d{8})?$/, "Enter a valid Bangladeshi mobile number, like 01712345678"),
  address: z.string().trim().max(200, "Address is too long"),
});
type Values = z.infer<typeof schema>;

const ROLE_LABEL = { customer: "Customer", owner: "Equipment owner", admin: "Administrator" } as const;

function VerificationCard({ profile, onDone }: { profile: Profile; onDone: () => void }) {
  const form = useForm<{ documentUrl: string }>({
    resolver: zodResolver(z.object({ documentUrl: z.url("Upload your NID or trade licence") })),
    defaultValues: { documentUrl: "" },
  });
  const { status, note } = profile.ownerVerification;

  const submit = async ({ documentUrl }: { documentUrl: string }) => {
    try {
      const { message } = await sendJson<{ message: string }>("/users/me/verification", "POST", { documentUrl });
      toast.success(message);
      onDone();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <section className="rounded-2xl border bg-card p-6">
      <h2 className="text-lg font-bold">Owner verification</h2>
      {status === "verified" ? (
        <p className="mt-3 flex items-center gap-2 text-sm font-medium text-success">
          <ShieldCheck className="size-5" /> Your account is verified. Every listing shows the verified badge.
        </p>
      ) : status === "pending" ? (
        <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
          <Clock className="size-5 text-turmeric" /> Your document is waiting for review. This usually takes a day.
        </p>
      ) : (
        <form onSubmit={form.handleSubmit(submit, () => toast.error("Please upload a document first"))} className="mt-3 space-y-4">
          <p className="flex items-start gap-2 text-sm text-muted-foreground">
            <ShieldAlert className="mt-0.5 size-5 shrink-0 text-turmeric" />
            {status === "rejected"
              ? `Your last document was not accepted: ${note}. Please upload a clearer one.`
              : "Verified owners get a badge on every listing and more bookings. Upload a photo of your NID or trade licence. Only admins review it, through a private link that is not shown on the site."}
          </p>
          <ImageField control={form.control} name="documentUrl" label="NID or trade licence" />
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? "Submitting..." : "Submit for verification"}
          </Button>
        </form>
      )}
    </section>
  );
}

export default function ProfileView() {
  const router = useRouter();
  const { data: profile, error, reload } = useApiData<Profile>("/users/me");
  const [saving, setSaving] = useState(false);
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { name: "", image: "", phone: "", address: "" } });

  useEffect(() => {
    if (profile) form.reset({ name: profile.name, image: profile.image ?? "", phone: profile.phone ?? "", address: profile.address ?? "" });
  }, [profile, form]);

  const save = async (values: Values) => {
    setSaving(true);
    try {
      const { message } = await sendJson<{ message: string }>("/users/me", "PATCH", values);
      toast.success(message);
      reload();
      authClient.$store.notify("$sessionSignal");
      router.refresh();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  if (error) return <p className="rounded-2xl border border-dashed p-8 text-center text-muted-foreground">{error}</p>;
  if (!profile) return <Skeleton className="h-96 w-full rounded-2xl" />;

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[340px_1fr]">
      <aside className="h-fit rounded-2xl border bg-card p-6 text-center">
        <Avatar className="mx-auto size-24 border-4 border-secondary">
          {profile.image && <AvatarImage src={profile.image} alt={profile.name} />}
          <AvatarFallback className="bg-secondary text-2xl font-bold">{initials(profile.name)}</AvatarFallback>
        </Avatar>
        <h2 className="mt-4 text-xl font-bold">{profile.name}</h2>
        <Badge variant="secondary" className="mt-2 gap-1">
          {profile.ownerVerification.status === "verified" && <BadgeCheck className="size-3.5 text-success" />}
          {ROLE_LABEL[profile.role]}
        </Badge>
        <dl className="mt-6 space-y-3 text-left text-sm">
          <div className="flex items-center gap-2 text-muted-foreground"><Mail className="size-4" /> <span className="truncate">{profile.email}</span></div>
          <div className="flex items-center gap-2 text-muted-foreground"><CalendarDays className="size-4" /> Joined {formatDay(profile.createdAt)}</div>
        </dl>
      </aside>

      <div className="space-y-6">
        <section className="rounded-2xl border bg-card p-6">
          <h2 className="text-lg font-bold">Profile information</h2>
          <p className="text-sm text-muted-foreground">
            {profile.role === "owner"
              ? "Renters see your name and phone number on your listings. Your email stays private."
              : "Owners see your name and the contact number you enter when you book. Your email stays private."}
          </p>
          <form onSubmit={form.handleSubmit(save, () => toast.error("Please fix the highlighted fields"))} noValidate className="mt-6">
            <FieldGroup>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <TextField control={form.control} name="name" label="Name" autoComplete="name" />
                <TextField control={form.control} name="phone" label="Phone number" placeholder="01712345678" autoComplete="tel" />
              </div>
              <TextField control={form.control} name="address" label="Address" placeholder="House, road, area, district" autoComplete="street-address" />
              <ImageField control={form.control} name="image" label="Profile image" round />
              <Button type="submit" className="w-fit" disabled={saving}>
                {saving ? "Saving..." : "Save changes"}
              </Button>
            </FieldGroup>
          </form>
        </section>
        {profile.role === "owner" && <VerificationCard profile={profile} onDone={reload} />}
      </div>
    </div>
  );
}

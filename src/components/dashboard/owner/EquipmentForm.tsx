"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Info } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import ImageField from "@/components/forms/ImageField";
import TextField from "@/components/forms/TextField";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DISTRICTS } from "@/lib/districts";
import { POLICY_TEXT, RENTAL_LABEL, RENTAL_UNIT } from "@/lib/format";
import { apiFetch } from "@/lib/api";
import { CATEGORIES, type CategoryStat, CONDITIONS, type Equipment, RENTAL_TYPES } from "@/lib/types";
import { sendJson } from "@/lib/use-api";

const whole = (label: string, min: number, max: number) =>
  z.number({ message: `Enter the ${label}` }).int(`${label[0].toUpperCase()}${label.slice(1)} must be a whole number`).min(min, `${label[0].toUpperCase()}${label.slice(1)} must be at least ${min}`).max(max, `${label[0].toUpperCase()}${label.slice(1)} is too high`);

const NEW_CATEGORY = "__new__";
const CATEGORY_NAME = /^[\p{L}\p{N}][\p{L}\p{N} &,'-]*$/u;

const schema = z
  .object({
    name: z.string().trim().min(3, "Name must be at least 3 characters").max(100, "Name is too long"),
    description: z.string().trim().min(30, "Description must be at least 30 characters").max(2000, "Description is too long"),
    category: z.string().min(1, "Choose a category"),
    newCategory: z.string().trim(),
    brand: z.string().trim().min(1, "Enter the brand").max(60),
    model: z.string().trim().min(1, "Enter the model").max(60),
    condition: z.enum(CONDITIONS, { message: "Choose the condition" }),
    image: z.url("Upload a photo of the equipment"),
    area: z.string().trim().min(2, "Enter the area").max(80),
    district: z.enum(DISTRICTS, { message: "Choose a district" }),
    rentalPrice: whole("rental price", 1, 10_000_000),
    rentalType: z.enum(RENTAL_TYPES, { message: "Choose a rental type" }),
    totalQuantity: whole("quantity", 1, 10_000),
    bufferDays: whole("buffer", 0, 14),
    deposit: whole("deposit", 0, 1_000_000),
    deliveryFee: whole("delivery fee", 0, 100_000),
    serviceKind: z.enum(["none", "setup", "operator"]),
    serviceFee: whole("service fee", 0, 1_000_000),
    serviceFeeType: z.enum(["per_booking", "per_day"]),
    terms: z.string().trim().min(20, "Rental terms must be at least 20 characters").max(2000, "Terms are too long"),
    cancellationPolicy: z.enum(["flexible", "moderate", "strict"]),
  })
  .refine((v) => v.serviceKind === "none" || v.serviceFee > 0, { message: "Enter the fee for this service", path: ["serviceFee"] })
  .superRefine((v, ctx) => {
    if (v.category !== NEW_CATEGORY) return;
    const name = v.newCategory;
    if (name.length < 3 || name.length > 40) ctx.addIssue({ code: "custom", message: "Category name must be 3 to 40 characters", path: ["newCategory"] });
    else if (!CATEGORY_NAME.test(name)) ctx.addIssue({ code: "custom", message: "Use letters, numbers, spaces and & , ' - only", path: ["newCategory"] });
  });

type Values = z.infer<typeof schema>;

function defaults(item?: Equipment): Values {
  return {
    name: item?.name ?? "",
    description: item?.description ?? "",
    category: item?.category ?? "",
    newCategory: "",
    brand: item?.brand ?? "",
    model: item?.model ?? "",
    condition: item?.condition ?? "Good",
    image: item?.image ?? "",
    area: item?.location.area ?? "",
    district: (item?.location.district as Values["district"]) ?? "Dhaka",
    rentalPrice: item?.rentalPrice ?? (undefined as unknown as number),
    rentalType: item?.rentalType ?? "daily",
    totalQuantity: item?.totalQuantity ?? 1,
    bufferDays: item?.bufferDays ?? 0,
    deposit: item?.deposit ?? 0,
    deliveryFee: item?.deliveryFee ?? 0,
    serviceKind: item?.serviceOption.kind ?? "none",
    serviceFee: item?.serviceOption.fee ?? 0,
    serviceFeeType: item?.serviceOption.feeType ?? "per_booking",
    terms: item?.terms ?? "",
    cancellationPolicy: item?.cancellationPolicy ?? "flexible",
  };
}

function SelectField({ label, value, onChange, options, error, id, placeholder }: {
  label: string;
  value?: string;
  onChange: (value: string) => void;
  options: readonly { value: string; label: string }[];
  error?: { message?: string };
  id: string;
  placeholder?: string;
}) {
  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id={id} className="w-full rounded-xl px-3.5 data-[size=default]:h-10" aria-invalid={Boolean(error)}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent className="max-h-72">
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <FieldError errors={[error]} />
    </Field>
  );
}

const asOptions = (list: readonly string[]) => list.map((value) => ({ value, label: value }));

export default function EquipmentForm({
  item,
  owner,
  afterSave,
}: {
  item?: Equipment;
  owner: { name: string; email?: string };
  afterSave: string;
}) {
  const router = useRouter();
  const editing = Boolean(item);
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: defaults(item) });
  const { control } = form;
  const [serviceKind, policy, category] = useWatch({ control, name: ["serviceKind", "cancellationPolicy", "category"] });
  const [categoryNames, setCategoryNames] = useState<string[]>([...CATEGORIES]);

  useEffect(() => {
    apiFetch<CategoryStat[]>("/equipment/categories")
      .then((rows) => setCategoryNames(rows.map((row) => row.name)))
      .catch(() => {});
  }, []);

  const categoryOptions = [
    ...asOptions(item && !categoryNames.includes(item.category) ? [...categoryNames, item.category] : categoryNames),
    { value: NEW_CATEGORY, label: "+ New category" },
  ];

  const onSubmit = async (v: Values) => {
    const payload = {
      name: v.name,
      description: v.description,
      category: v.category === NEW_CATEGORY ? v.newCategory : v.category,
      brand: v.brand,
      model: v.model,
      condition: v.condition,
      image: v.image,
      location: { area: v.area, district: v.district },
      rentalPrice: v.rentalPrice,
      rentalType: v.rentalType,
      totalQuantity: v.totalQuantity,
      bufferDays: v.bufferDays,
      deposit: v.deposit,
      deliveryFee: v.deliveryFee,
      serviceOption: { kind: v.serviceKind, fee: v.serviceKind === "none" ? 0 : v.serviceFee, feeType: v.serviceFeeType },
      terms: v.terms,
      cancellationPolicy: v.cancellationPolicy,
    };
    try {
      const { message } = editing
        ? await sendJson<{ message: string }>(`/equipment/${item!._id}`, "PATCH", payload)
        : await sendJson<{ message: string }>("/equipment", "POST", payload);
      toast.success(message);
      router.push(afterSave);
      router.refresh();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const select = (name: keyof Values, label: string, options: readonly { value: string; label: string }[], placeholder?: string) => (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <SelectField id={name} label={label} value={field.value as string} onChange={field.onChange} options={options} error={fieldState.error} placeholder={placeholder} />
      )}
    />
  );

  return (
    <form onSubmit={form.handleSubmit(onSubmit, () => toast.error("Please fix the highlighted fields"))} noValidate className="space-y-8">
      <div className="rounded-2xl border bg-card p-6">
        <FieldSet>
          <FieldLegend className="mb-5 font-heading font-semibold data-[variant=legend]:text-xl">Equipment details</FieldLegend>
          <FieldGroup>
            <TextField control={control} name="name" label="Equipment name" placeholder="e.g. Silent diesel generator 20 kVA" />
            <TextField control={control} name="description" label="Description" multiline placeholder="What it is, what it is good for, what is included" description="At least 30 characters" />
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {select("category", "Category", categoryOptions, "Choose a category")}
              {select("condition", "Equipment condition", asOptions(CONDITIONS))}
              <TextField control={control} name="brand" label="Brand" placeholder="e.g. Cummins" />
              <TextField control={control} name="model" label="Model" placeholder="e.g. C22 D5" />
            </div>
            {category === NEW_CATEGORY && (
              <TextField
                control={control}
                name="newCategory"
                label="New category name"
                placeholder="e.g. Musical Instruments"
                description="No category fits? Name a new one. An admin reviews it together with your listing, and it goes public once the listing is approved."
              />
            )}
            <ImageField control={control} name="image" label="Equipment image" description="A clear photo of the actual item. Upload it (stored on imgbb) or paste an image link." />
          </FieldGroup>
        </FieldSet>
      </div>

      <div className="rounded-2xl border bg-card p-6">
        <FieldSet>
          <FieldLegend className="mb-5 font-heading font-semibold data-[variant=legend]:text-xl">Location and pricing</FieldLegend>
          <FieldGroup>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <TextField control={control} name="area" label="Area" placeholder="e.g. Mirpur 10" />
              {select("district", "District", asOptions(DISTRICTS))}
              <TextField control={control} name="rentalPrice" label="Rental price (৳)" type="number" min={1} />
              {select("rentalType", "Rental type", RENTAL_TYPES.map((value) => ({ value, label: `${RENTAL_LABEL[value]} (price per ${RENTAL_UNIT[value]})` })))}
              <TextField control={control} name="totalQuantity" label="Available quantity" type="number" min={1} description="How many identical units you have" />
              <TextField control={control} name="bufferDays" label="Buffer days after each rental" type="number" min={0} description="Days kept free for cleaning or teardown" />
              <TextField control={control} name="deposit" label="Refundable deposit (৳)" type="number" min={0} />
              <TextField control={control} name="deliveryFee" label="Delivery and pickup fee (৳)" type="number" min={0} description="Use 0 for self pickup only" />
            </div>
          </FieldGroup>
        </FieldSet>
      </div>

      <div className="rounded-2xl border bg-card p-6">
        <FieldSet>
          <FieldLegend className="mb-5 font-heading font-semibold data-[variant=legend]:text-xl">Service, terms and policy</FieldLegend>
          <FieldGroup>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {select("serviceKind", "Setup or operator", [
                { value: "none", label: "Not offered" },
                { value: "setup", label: "Setup crew" },
                { value: "operator", label: "Operator" },
              ])}
              {serviceKind !== "none" && (
                <>
                  <TextField control={control} name="serviceFee" label="Service fee (৳)" type="number" min={0} />
                  {select("serviceFeeType", "Charged", [
                    { value: "per_booking", label: "Once per booking" },
                    { value: "per_day", label: "Per day" },
                  ])}
                </>
              )}
            </div>
            <TextField control={control} name="terms" label="Rental terms and conditions" multiline placeholder="Damage charges, how it must be used, what the customer must provide" />
            {select("cancellationPolicy", "Cancellation policy", [
              { value: "flexible", label: "Flexible" },
              { value: "moderate", label: "Moderate" },
              { value: "strict", label: "Strict" },
            ])}
            <p className="-mt-3 text-sm text-muted-foreground">{POLICY_TEXT[policy]}</p>
          </FieldGroup>
        </FieldSet>
      </div>

      <div className="flex flex-col gap-4 rounded-2xl border bg-muted/40 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3 text-sm">
          <Info className="mt-0.5 size-4 shrink-0 text-primary" />
          <p>
            Owner: <span className="font-medium">{owner.name}</span>
            {owner.email ? ` (${owner.email})` : ""}.{" "}
            {editing ? (
              <>Status: <span className="font-medium capitalize">{item!.status}</span>.</>
            ) : (
              <>Status: <span className="font-medium">Pending</span> until an admin approves it.</>
            )}
          </p>
        </div>
        <div className="flex gap-3">
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? "Saving..." : editing ? "Save changes" : "Submit for approval"}
          </Button>
        </div>
      </div>
    </form>
  );
}

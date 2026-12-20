"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, CalendarDays, CheckCircle2, CreditCard, Loader2, Lock } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { DateRange } from "react-day-picker";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import TextField from "@/components/forms/TextField";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { dateKey, fromKey } from "@/lib/dates";
import { addDaysKey, formatDay, RENTAL_UNIT, taka, todayKey } from "@/lib/format";
import { MAX_HOURS } from "@/lib/types";
import type { EquipmentDetails, Quote } from "@/lib/types";
import { authedFetch, sendJson } from "@/lib/use-api";
import { cn } from "@/lib/utils";
import { useSite } from "@/components/SiteContext";

const PHONE = /^(?:\+?88)?01[3-9]\d{8}$/;

function makeSchema(total: number, hourly: boolean) {
  return z
    .object({
      startDate: z.string().min(1, hourly ? "Choose your rental date" : "Choose your rental dates"),
      endDate: z.string().min(1, hourly ? "Choose your rental date" : "Choose your rental dates"),
      hours: z
        .number({ message: "Enter how many hours you need" })
        .int("Whole hours only")
        .min(1, "At least 1 hour")
        .max(MAX_HOURS, `At most ${MAX_HOURS} hours`),
      quantity: z
        .number({ message: "Enter how many you need" })
        .int("Whole numbers only")
        .min(1, "At least 1")
        .max(total, `Only ${total} exist in total`),
      contactNumber: z.string().trim().regex(PHONE, "Enter a valid Bangladeshi mobile number, like 01712345678"),
      deliveryAddress: z.string().trim().min(5, "Enter the delivery or pickup address").max(200, "Address is too long"),
      delivery: z.boolean(),
      withService: z.boolean(),
      notes: z.string().trim().max(500, "Notes are too long"),
    })
    .refine((v) => !v.startDate || v.startDate >= todayKey(), { message: "The rental cannot start in the past", path: ["startDate"] })
    .refine((v) => !v.startDate || !v.endDate || v.endDate <= addDaysKey(v.startDate, 89), { message: "Rentals can be at most 90 days", path: ["startDate"] });
}

type Values = z.infer<ReturnType<typeof makeSchema>>;

function Line({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <div className={cn("flex justify-between gap-4 text-sm", muted && "text-muted-foreground")}>
      <span>{label}</span>
      <span className="font-medium tabular-nums">{value}</span>
    </div>
  );
}

export default function BookingDialog({ item }: { item: EquipmentDetails }) {
  const site = useSite();
  const [open, setOpen] = useState(false);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [quoting, setQuoting] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const hourly = item.rentalType === "hourly";
  const schema = useMemo(() => makeSchema(item.totalQuantity, hourly), [item.totalQuantity, hourly]);
  const hasService = item.serviceOption.kind !== "none";
  const serviceLabel = item.serviceOption.kind === "operator" ? "Operator included" : "Setup crew included";

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      startDate: "",
      endDate: "",
      hours: 2,
      quantity: 1,
      contactNumber: "",
      deliveryAddress: "",
      delivery: item.deliveryFee > 0,
      withService: false,
      notes: "",
    },
  });
  const [startDate, endDate, hours, quantity, delivery, withService] = useWatch({
    control: form.control,
    name: ["startDate", "endDate", "hours", "quantity", "delivery", "withService"],
  });

  useEffect(() => {
    if (!startDate || !endDate || !quantity || quantity < 1) return;
    if (hourly && (!hours || hours < 1 || hours > MAX_HOURS)) return;
    let active = true;
    const timer = setTimeout(() => {
      setQuoting(true);
      const query = new URLSearchParams({ startDate, endDate, quantity: String(quantity), delivery: String(delivery), withService: String(withService) });
      if (hourly) query.set("hours", String(hours));
      authedFetch<Quote>(`/equipment/${item._id}/quote?${query}`)
        .then((data) => active && setQuote(data))
        .catch((error) => active && (setQuote(null), toast.error((error as Error).message)))
        .finally(() => active && setQuoting(false));
    }, 300);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [item._id, hourly, startDate, endDate, hours, quantity, delivery, withService]);

  const range: DateRange | undefined = startDate ? { from: fromKey(startDate), to: endDate ? fromKey(endDate) : undefined } : undefined;
  const ready = Boolean(startDate && endDate && quote);

  const onSubmit = async (values: Values) => {
    if (!quote?.enough) {
      toast.error("Not enough units are free for those dates. Try one of the suggested dates.");
      return;
    }
    setRedirecting(true);
    try {
      const { hours: chosenHours, ...rest } = values;
      const body = { equipmentId: item._id, ...rest, ...(hourly ? { hours: chosenHours } : {}) };
      const { url } = await sendJson<{ url: string }>("/bookings/checkout", "POST", body);
      toast.success("Your items are held for 30 minutes. Taking you to secure payment...");
      window.location.assign(url);
    } catch (error) {
      toast.error((error as Error).message);
      setRedirecting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="lg" className="h-12 w-full text-base">
          <CalendarDays /> Book Now
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="font-heading text-2xl">Book {item.name}</DialogTitle>
          <DialogDescription>
            {taka(item.rentalPrice)} per {RENTAL_UNIT[item.rentalType]} per unit · {item.totalQuantity} in stock · {item.location.area},{" "}
            {item.location.district}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit, () => toast.error("Please fix the highlighted fields"))} noValidate className="grid grid-cols-1 gap-6 md:grid-cols-[auto_1fr]">
          <div className="space-y-2">
            <Controller
              control={form.control}
              name="startDate"
              render={({ fieldState }) => (
                <Field>
                  <FieldLabel>{hourly ? "Rental date" : "Rental start and end date"}</FieldLabel>
                  {hourly ? (
                    <Calendar
                      mode="single"
                      selected={startDate ? fromKey(startDate) : undefined}
                      onSelect={(next) => {
                        const key = next ? dateKey(next) : "";
                        form.setValue("startDate", key, { shouldValidate: true });
                        form.setValue("endDate", key, { shouldValidate: true });
                      }}
                      disabled={[{ before: fromKey(todayKey()) }, { after: fromKey(addDaysKey(todayKey(), 365)) }]}
                      className="rounded-xl border"
                    />
                  ) : (
                    <Calendar
                      mode="range"
                      selected={range}
                      onSelect={(next) => {
                        form.setValue("startDate", next?.from ? dateKey(next.from) : "", { shouldValidate: true });
                        form.setValue("endDate", next?.to ? dateKey(next.to) : next?.from ? dateKey(next.from) : "", { shouldValidate: true });
                      }}
                      disabled={[{ before: fromKey(todayKey()) }, { after: fromKey(addDaysKey(todayKey(), 365)) }]}
                      className="rounded-xl border"
                    />
                  )}
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            {startDate && (
              <p className="text-sm text-muted-foreground">
                {hourly ? formatDay(startDate) : `${formatDay(startDate)} to ${formatDay(endDate || startDate)}`}
              </p>
            )}
            <p className="flex max-w-xs items-center gap-1.5 text-xs text-muted-foreground">
              <Lock className="size-3 shrink-0" />
              {hourly
                ? `Charged by the hour, up to ${MAX_HOURS} hours. The item is kept for you all day.`
                : "Days count by the calendar: pick up Saturday, return Sunday is 2 days."}
            </p>
          </div>

          <div>
            <FieldGroup>
              {hourly && <TextField control={form.control} name="hours" label="Hours needed" type="number" min={1} />}
              <TextField control={form.control} name="quantity" label="Required quantity" type="number" min={1} />
              <TextField control={form.control} name="contactNumber" label="Contact number" placeholder="01712345678" autoComplete="tel" />
              <TextField control={form.control} name="deliveryAddress" label="Delivery address" placeholder="House, road, area, Dhaka" autoComplete="street-address" />
              {item.deliveryFee > 0 && (
                <Controller
                  control={form.control}
                  name="delivery"
                  render={({ field }) => (
                    <label className="flex items-center justify-between gap-3 rounded-xl border p-3 text-sm">
                      <span>
                        Delivery and pickup <span className="text-muted-foreground">({taka(item.deliveryFee)})</span>
                      </span>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </label>
                  )}
                />
              )}
              {hasService && (
                <Controller
                  control={form.control}
                  name="withService"
                  render={({ field }) => (
                    <label className="flex items-center justify-between gap-3 rounded-xl border p-3 text-sm">
                      <span>
                        {serviceLabel}{" "}
                        <span className="text-muted-foreground">
                          ({taka(item.serviceOption.fee)} {item.serviceOption.feeType === "per_day" ? "per day" : "per booking"})
                        </span>
                      </span>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </label>
                  )}
                />
              )}
              <TextField control={form.control} name="notes" label="Additional notes" multiline placeholder="Event time, floor, access or anything the owner should know" />
            </FieldGroup>
          </div>

          <div className="md:col-span-2">
            <div className="rounded-2xl border bg-muted/40 p-5">
              {!startDate || !endDate ? (
                <p className="text-sm text-muted-foreground">
                  {hourly ? "Choose your date to see availability and the full price." : "Choose your dates to see availability and the full price."}
                </p>
              ) : quoting && !quote ? (
                <p className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="size-4 animate-spin" /> Checking availability...
                </p>
              ) : quote ? (
                <div className="space-y-4">
                  {quote.enough ? (
                    <p className="flex items-center gap-2 text-sm font-medium text-success">
                      <CheckCircle2 className="size-4" /> {quote.available} available for your dates. You need {quantity}.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      <p className="flex items-center gap-2 text-sm font-medium text-destructive">
                        <AlertTriangle className="size-4" />
                        {quote.available === 0 ? "Fully booked for those dates." : `Only ${quote.available} left for those dates.`}
                      </p>
                      {quote.suggestions.length > 0 && (
                        <div className="flex flex-wrap items-center gap-2 text-sm">
                          <span className="text-muted-foreground">These dates work:</span>
                          {quote.suggestions.map((s) => (
                            <Button
                              key={s.startDate}
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                form.setValue("startDate", s.startDate, { shouldValidate: true });
                                form.setValue("endDate", s.endDate, { shouldValidate: true });
                              }}
                            >
                              {formatDay(s.startDate, { year: undefined })}
                              {s.endDate !== s.startDate ? ` to ${formatDay(s.endDate, { year: undefined })}` : ""}
                            </Button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                  <div className={cn("space-y-1.5", quoting && "opacity-60")}>
                    <Line
                      label={`${quantity} x ${taka(quote.price.unitPrice)} x ${quote.price.units} ${RENTAL_UNIT[item.rentalType]}${quote.price.units === 1 ? "" : "s"}`}
                      value={taka(quote.price.rental)}
                    />
                    {quote.price.service > 0 && <Line label={serviceLabel} value={taka(quote.price.service)} />}
                    {quote.price.delivery > 0 && <Line label="Delivery and pickup" value={taka(quote.price.delivery)} />}
                    {quote.price.deposit > 0 && <Line label="Refundable deposit" value={taka(quote.price.deposit)} muted />}
                    <div className="flex justify-between border-t pt-2 font-heading text-lg font-bold">
                      <span>Total today</span>
                      <span>{taka(quote.price.total)}</span>
                    </div>
                    {quote.price.deposit > 0 && (
                      <p className="text-xs text-muted-foreground">The {taka(quote.price.deposit)} deposit comes back to your card after the gear is returned in good condition.</p>
                    )}
                  </div>
                </div>
              ) : null}
            </div>
            <Button type="submit" size="lg" className="mt-4 h-12 w-full text-base" disabled={!ready || !quote?.enough || quoting || redirecting}>
              {redirecting ? <Loader2 className="animate-spin" /> : <CreditCard />}
              {redirecting ? "Opening secure payment..." : quote ? `Confirm and pay ${taka(quote.price.total)}` : "Confirm booking"}
            </Button>
            {site.testPayments && (
            <p className="mt-2 text-center text-xs text-muted-foreground">
              Payments are processed by Stripe in test mode, so no real money moves. Use card <span className="font-medium text-foreground">4242 4242 4242 4242</span>, any
              future expiry date such as <span className="font-medium text-foreground">12/34</span> and any 3-digit CVC such as{" "}
              <span className="font-medium text-foreground">123</span>.
            </p>
            )}
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

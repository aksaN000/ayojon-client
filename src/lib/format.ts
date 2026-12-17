import type { BookingStatus, ClaimStatus, PaymentStatus, RentalType } from "./types";

export function taka(amount: number) {
  return `৳${Math.round(amount).toLocaleString("en-IN")}`;
}

export const RENTAL_UNIT: Record<RentalType, string> = { hourly: "hour", daily: "day", weekly: "week", monthly: "month" };
export const RENTAL_LABEL: Record<RentalType, string> = { hourly: "Hourly", daily: "Daily", weekly: "Weekly", monthly: "Monthly" };

export function perUnit(rentalType: RentalType) {
  return `/ ${RENTAL_UNIT[rentalType]}`;
}

export function formatDay(value: string | Date, options: Intl.DateTimeFormatOptions = {}) {
  const date = typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00Z`) : new Date(value);
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC", ...options }).format(date);
}

export function tableDay(value: string | Date) {
  const sameYear = formatDay(value, { day: undefined, month: undefined }) === String(new Date().getUTCFullYear());
  return formatDay(value, sameYear ? { year: undefined } : {});
}

export function formatDateTime(value: string | Date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Dhaka",
  }).format(new Date(value));
}

export function todayKey() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());
}

export function addDaysKey(key: string, days: number) {
  const date = new Date(`${key}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export const BOOKING_STATUS: Record<BookingStatus, { label: string; tone: "info" | "success" | "warning" | "muted" | "danger" }> = {
  pending_payment: { label: "Awaiting payment", tone: "warning" },
  confirmed: { label: "Confirmed", tone: "info" },
  handed_over: { label: "With customer", tone: "info" },
  completed: { label: "Completed", tone: "success" },
  cancelled: { label: "Cancelled", tone: "danger" },
  expired: { label: "Expired", tone: "muted" },
};

export const PAYMENT_STATUS: Record<PaymentStatus, { label: string; tone: "info" | "success" | "warning" | "muted" | "danger" }> = {
  unpaid: { label: "Unpaid", tone: "warning" },
  paid: { label: "Paid", tone: "success" },
  refunded: { label: "Refunded", tone: "muted" },
  partially_refunded: { label: "Deposit refunded", tone: "success" },
};

export const POLICY_TEXT = {
  flexible: "Full refund up to 24 hours before the rental starts, 50% of the rental after that.",
  moderate: "Full refund up to 5 days before, 50% of the rental up to 24 hours before, no rental refund after that.",
  strict: "50% of the rental refunded up to 7 days before, no rental refund after that.",
} as const;

export function plural(count: number, word: string, many = `${word}s`) {
  return `${count.toLocaleString("en-IN")} ${count === 1 ? word : many}`;
}

type PeriodBooking = { startDate: string; endDate: string; equipment: { rentalType: RentalType }; price: { days: number; units: number } };

export function rentalLength(booking: PeriodBooking) {
  return booking.equipment.rentalType === "hourly" ? plural(booking.price.units, "hour") : plural(booking.price.days, "day");
}

export function rentalDates(booking: PeriodBooking, options: { short?: boolean } = {}) {
  const first = formatDay(booking.startDate, options.short ? { year: undefined } : {});
  return booking.startDate.slice(0, 10) === booking.endDate.slice(0, 10) ? formatDay(booking.startDate) : `${first} to ${formatDay(booking.endDate)}`;
}

export function paymentBadge(booking: { status: BookingStatus; paymentStatus: PaymentStatus }) {
  if (booking.paymentStatus === "partially_refunded" && booking.status === "cancelled") return { label: "Partly refunded", tone: "warning" as const };
  return PAYMENT_STATUS[booking.paymentStatus];
}

export const CLAIM_STATUS: Record<ClaimStatus, { label: string; tone: "info" | "success" | "warning" | "muted" | "danger" }> = {
  pending: { label: "Claim awaiting renter", tone: "warning" },
  accepted: { label: "Claim accepted", tone: "muted" },
  disputed: { label: "Claim disputed", tone: "danger" },
  upheld: { label: "Claim upheld", tone: "muted" },
  refunded: { label: "Claim refunded", tone: "success" },
  split: { label: "Claim split", tone: "info" },
};

export const CATEGORIES = [
  "Event Equipment",
  "Decoration & Party",
  "Catering & Kitchen",
  "Sound & Lighting",
  "Power & Generators",
  "Photography Equipment",
  "Electronics",
  "Construction Equipment",
  "Vehicles & Transportation",
  "Agriculture Equipment",
  "Medical & Care",
  "Camping & Outdoor",
  "Sports & Fitness",
  "Venues & Spaces",
  "Tools & DIY",
] as const;
export type Category = string;

export const RENTAL_TYPES = ["hourly", "daily", "weekly", "monthly"] as const;
export const MAX_HOURS = 12;
export type RentalType = (typeof RENTAL_TYPES)[number];
export const CONDITIONS = ["New", "Like new", "Good", "Fair"] as const;
export type Role = "customer" | "owner" | "admin";
export type EquipmentStatus = "pending" | "approved" | "rejected";
export type CancellationPolicy = "flexible" | "moderate" | "strict";

export type ServiceOption = { kind: "none" | "setup" | "operator"; fee: number; feeType: "per_booking" | "per_day" };

export type Equipment = {
  _id: string;
  seed?: boolean;
  name: string;
  description: string;
  category: Category;
  brand: string;
  model: string;
  condition: (typeof CONDITIONS)[number];
  image: string;
  location: { area: string; district: string };
  rentalPrice: number;
  rentalType: RentalType;
  totalQuantity: number;
  bufferDays: number;
  deposit: number;
  deliveryFee: number;
  serviceOption: ServiceOption;
  terms: string;
  cancellationPolicy: CancellationPolicy;
  status: EquipmentStatus;
  rejectionReason: string | null;
  owner: { id: string; name: string; image?: string | null; verified: boolean };
  ratingAvg: number;
  ratingCount: number;
  bookingCount: number;
  availableToday: number;
  createdAt: string;
  updatedAt: string;
};

export type EquipmentDetails = Omit<Equipment, "owner"> & {
  owner: { id: string; name: string; image: string | null; verified: boolean; memberSince: string | null; phone: string | null; listings: number };
  isOwner: boolean;
};

export type Paginated<T> = { items: T[]; total: number; page: number; pages: number };

export type PriceBreakdown = {
  days: number;
  units: number;
  unitPrice: number;
  rental: number;
  service: number;
  delivery: number;
  deposit: number;
  total: number;
};

export type Quote = { available: number; enough: boolean; price: PriceBreakdown; suggestions: { startDate: string; endDate: string }[] };
export type CalendarDay = { date: string; available: number };

export type BookingStatus = "pending_payment" | "confirmed" | "handed_over" | "completed" | "cancelled" | "expired";
export type PaymentStatus = "unpaid" | "paid" | "refunded" | "partially_refunded";

export type Person = { id: string; name: string; email: string; image?: string | null };
export type ConditionCheck = { photos: string[]; note: string; at: string };

export type Booking = {
  seed?: boolean;
  _id: string;
  equipment: { id: string; name: string; image: string; category: Category; rentalType: RentalType };
  customer: Person;
  owner: Person;
  startDate: string;
  endDate: string;
  quantity: number;
  contactNumber: string;
  deliveryAddress: string;
  delivery: boolean;
  withService: boolean;
  notes: string;
  price: PriceBreakdown;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  handover: ConditionCheck | null;
  returned: (ConditionCheck & { damageClaim: number; claimReason: string }) | null;
  reviewed: boolean;
  createdAt: string;
  pickupCode?: string;
  returnCode?: string;
  sampleCodes?: { pickup: string; return: string };
  claim?: Claim | null;
  overdue?: boolean;
  ownerRecord?: { rentals: number; claims: number; overturned: number };
};

export type ClaimStatus = "pending" | "accepted" | "disputed" | "upheld" | "refunded" | "split";

export type Claim = {
  amount: number;
  reason: string;
  status: ClaimStatus;
  respondBy: string;
  reply: string | null;
  replyPhotos: string[];
  decision: { keep: number; note: string; at: string } | null;
  settledAt: string | null;
};

export type Review = {
  _id: string;
  customer: { id: string; name: string; image?: string | null };
  rating: number;
  comment: string;
  equipmentName?: string;
  createdAt: string;
};

export type CategoryStat = { name: Category; count: number; minPrice: number | null; image: string | null; builtIn: boolean };
export type TrustedOwner = { _id: string; name: string; image: string | null; verified: boolean; listings: number; rentals: number; rating: number | null; areas: string[] };

export type Profile = {
  _id: string;
  name: string;
  email: string;
  image: string | null;
  role: Role;
  phone?: string | null;
  address?: string | null;
  ownerVerification: { status: "none" | "pending" | "verified" | "rejected"; documentUrl: string | null; note: string | null };
  createdAt: string;
};

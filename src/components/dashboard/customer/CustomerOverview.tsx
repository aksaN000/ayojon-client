"use client";

import { CalendarCheck, CalendarDays, Wallet } from "lucide-react";
import InsightsPanel, { type Kpi } from "../InsightsPanel";

const KPIS: Kpi[] = [
  { key: "spent", label: "Spent", icon: Wallet, money: true, href: "/dashboard/rentals", info: "Card payments you made in the period, minus refunds. Deposits are included until they come back." },
  { key: "bookings", label: "Bookings", icon: CalendarCheck, href: "/dashboard/rentals", info: "Paid bookings you made in the period, including ones cancelled later." },
  { key: "days", label: "Unit days rented", icon: CalendarDays, unit: "days", href: "/dashboard/rentals", info: "Rental days times units, for rentals that started in the period. Ten chairs for two days count as twenty." },
];

export default function CustomerOverview() {
  return <InsightsPanel kpis={KPIS} />;
}

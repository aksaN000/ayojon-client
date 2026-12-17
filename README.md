# Ayojon

**Ayojon** (আয়োজন, "the arrangements made for an occasion") is an equipment rental marketplace for Bangladesh. Owners list chairs, shamiana, sound, lights, generators, cameras, excavators, hospital beds, camping gear and more across twelve categories, rented by the hour, day, week or month. Customers see live stock for their dates, pay the full price up front with Stripe, and get a refundable deposit back after returning the gear.

**Live site:** https://ayojon-rentals.vercel.app

**Server repository:** https://github.com/aksaN000/ayojon-server

## Why it exists

Most equipment in Bangladesh, from wedding chairs and generators to cameras, mixers and power tillers, is still rented by phone. You cannot see if 200 chairs are free on your date, prices are negotiated, delivery fees are confirmed by phone, and owners usually ask for a 50% cash advance. Deposits are taken in cash with no record of the equipment's condition, so damage turns into an argument. Ayojon puts the stock, the price and the rules on the page, and settles deposits with photo evidence.

## Try it

The login page has two demo buttons:

| Demo account | Email | Password |
|---|---|---|
| Customer | demo.customer@ayojon.app | Customer123 |
| Owner | demo.owner@ayojon.app | Owner1234 |

For payments use Stripe's test card `4242 4242 4242 4242` with any future expiry date and any CVC.

## Key features

- **Live stock that cannot be double booked.** Every listing knows how many units are booked on each day, including buffer days for cleaning. A booking is checked and held inside a MongoDB transaction, so two customers can never take the last 50 chairs at the same time. A test with 100 simultaneous requests proves it.
- **The full price before you pay.** Rental by the hour, day, week or month, the optional setup crew or operator, delivery and pickup, and the refundable deposit, all in taka with lakh formatting.
- **Stripe Checkout.** Items are held for 30 minutes while the customer pays. A Stripe webhook confirms the booking and records the transaction; abandoned checkouts release the stock.
- **Handover and return photos with deposit settlement.** The owner photographs the gear at handover and return, then either refunds the deposit in full or keeps part of it with a written reason. Refunds go back to the card through Stripe.
- **Hourly rentals.** Excavators, threshers and photo booths are booked for one date and a number of hours, priced per hour and held for that day.
- **Suggested dates.** If an item is booked out, the booking form suggests the nearest dates that work.
- **Verified owners.** Owners upload an NID or trade licence; admins approve it from a queue and every listing gets a verified badge.
- **Three roles with their own dashboards.** Customers manage rentals, favourites and reviews. Owners add equipment, hand over and take back rentals, and see earnings and utilisation charts. Admins manage users and roles, approve or reject listings, monitor all rentals and see platform analytics.
- **Cancellation policies.** Flexible, moderate or strict, with the refund calculated automatically.
- **Reviews only from completed rentals**, so every review comes from a real booking.
- **Search, filters, sorting and pagination** on All Equipment, all done on the server: search by name or location, filter by category, district, rental type, price range and availability.
- **Light and dark themes**, saved in local storage, and Framer Motion animations on the home page.

## Pages

- Public: Home, All Equipment, How it works, About, Login, Register
- Private: Equipment details with booking, payment success
- Customer dashboard: My Rentals, Favorites, Profile
- Owner dashboard: Overview, Add Equipment, My Equipment, My Equipment Rental, My Profile
- Admin dashboard: Overview, All Users, All Equipment, All Rentals, Owner Verification, My Profile

## Tech stack

- Next.js 16 (App Router) with TypeScript and Tailwind CSS v4
- shadcn/ui on Radix, with recharts for dashboard charts
- BetterAuth with the MongoDB adapter, Google login and the JWT plugin, with roles
- Express and MongoDB API (separate repository), secured with JWT and role middlewares
- Stripe Checkout for payments, imgbb for image uploads

## npm packages

| Package | Used for |
|---|---|
| `next`, `react`, `react-dom` | The app itself |
| `better-auth`, `mongodb` | Email, password and Google login, sessions and JWTs stored in MongoDB |
| `shadcn`, `radix-ui`, `class-variance-authority`, `cn`, `tw-animate-css`, `lucide-react` | UI components, styling helpers and icons |
| `framer-motion` | Banner, featured equipment, category and review animations |
| `recharts` | Admin and owner analytics charts |
| `react-hook-form`, `@hookform/resolvers`, `zod` | Forms and validation |
| `react-day-picker`, `date-fns` | Rental date range picker |
| `next-themes` | Light and dark theme saved in local storage |
| `sonner` | Toast messages |
| `tailwindcss`, `@tailwindcss/turbopack`, `typescript`, `eslint`, `babel-plugin-react-compiler`, `tsx` | Build, styling and tooling |

## Running locally

1. Start the API from the `ayojon-server` repository.
2. Copy `.env.example` to `.env.local` and fill in the values.
3. Install, create the demo accounts and run:

```bash
npm install
npm run demo-users
npm run dev
```

## Photo credits

Equipment and page photos are openly licensed from Wikimedia Commons. Each photo's author, licence and source are listed in `public/gear/CREDITS.md`.

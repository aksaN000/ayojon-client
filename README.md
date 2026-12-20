# Ayojon

[![CI](https://github.com/aksaN000/ayojon-client/actions/workflows/ci.yml/badge.svg)](https://github.com/aksaN000/ayojon-client/actions/workflows/ci.yml)

**Ayojon** (আয়োজন, "the arrangements made for an occasion") is an equipment rental marketplace for Bangladesh. Owners list chairs, shamiana, sound, lights, generators, cameras, excavators, hospital beds, camping gear, sports kits, venues and tools across fifteen categories, rented by the hour, day, week or month. Customers see live stock for their dates, pay the full price up front with Stripe, and get a refundable deposit back after returning the gear.

**Live site:** https://ayojon-rentals.vercel.app

**Server repository:** https://github.com/aksaN000/ayojon-server

<p align="center">
  <img src="docs/screenshots/home.webp" width="74%" alt="Home page with search, live counts and the newest listings" />
  <img src="docs/screenshots/phone.webp" width="22%" alt="Home page on a phone" />
</p>

| Browse with filters | A listing with live stock |
|---|---|
| ![All Equipment page with category, rental type and price filters](docs/screenshots/browse.webp) | ![Listing page with photos, price, stock for today and the Book Now panel](docs/screenshots/detail.webp) |
| **My Rentals with the rental tracker** | **Owner dashboard** |
| ![My Rentals page with each rental's progress and its pickup or return code](docs/screenshots/rentals.webp) | ![Owner overview with earnings, bookings, attention items and recent activity](docs/screenshots/owner.webp) |

<details>
<summary>More screenshots</summary>

| Booking with a date range | How it works |
|---|---|
| ![Booking dialog with a calendar, quantity, delivery and setup options](docs/screenshots/booking.webp) | ![How it works page for renters and owners](docs/screenshots/how-it-works.webp) |
| **Owner's equipment table** | **Owner's rental tracker** |
| ![Owner's equipment table with price, stock and approval status](docs/screenshots/owner-equipment.webp) | ![Owner's rentals with handover, return and deposit steps](docs/screenshots/owner-rentals.webp) |

</details>

## Why it exists

Most equipment in Bangladesh, from wedding chairs and generators to cameras, mixers and power tillers, is still rented by phone. You cannot see if 200 chairs are free on your date, prices are negotiated, delivery fees are confirmed by phone, and owners usually ask for a 50% cash advance. Deposits are taken in cash with no record of the equipment's condition, so damage turns into an argument. Ayojon puts the stock, the price and the rules on the page, and settles deposits with photo evidence.

## Try it

The login page has two demo buttons:

| Demo account | Email | Password |
|---|---|---|
| Renter (customer) | demo.customer@ayojon.app | Customer123 |
| Owner | demo.owner@ayojon.app | Owner1234 |

For admin access, email [habitben34@gmail.com](mailto:habitben34@gmail.com) and the login will be shared with you.

Payments run in Stripe test mode, so no real money moves. Use the test card `4242 4242 4242 4242` with any future expiry date (for example `12/34`), any 3-digit CVC (for example `123`) and any name.

## How each role works

### Renter (customer)

Anyone who signs up with "I want to rent", and everyone who signs in with Google, is a renter.

1. Find equipment on All Equipment with search, filters and sorting, or from the home page.
2. Open a listing (login required) to see live stock for the next six weeks, the terms and the cancellation policy, and add it to favorites.
3. Book Now: choose dates (or a date and hours for hourly items), quantity, contact number and address, and optional delivery or setup. The form shows availability and the full price, including the refundable deposit, before payment.
4. Pay on Stripe Checkout. The items are held for 30 minutes while paying. After payment the booking is confirmed and appears in My Rentals.
5. When the items arrive, give the owner the **pickup code** shown in My Rentals; when you hand them back, give the **return code**. The owner cannot record either step without your code.
6. If the owner claims part of the deposit for damage, the rest is refunded at once and the claimed amount is held. My Rentals shows **Review claim** with the owner's reason and the handover (before) and return (after) photos side by side. Accept it, or dispute it with your explanation and photos within 48 hours; with no reply the claim stands. Disputes go to an admin.
7. Cancel from My Rentals any time before the start date; the refund follows the listing's cancellation policy. After the rental ends, leave one review.
8. Click any rental to see its details: price breakdown, progress, condition photos and claim. From there, or from the payment success page, open the **invoice** and print it or save it as a PDF.

### Owner

Anyone who signs up with "I want to list equipment" is an owner. An admin can also change a user's role.

1. **Add equipment** from the dashboard: photos, category (or a new category if none fits), price, rental type (hourly, daily, weekly or monthly), stock, deposit, delivery fee, optional setup or operator fee, terms and cancellation policy.
2. **Wait for approval.** New listings start as Pending and are not public until an admin approves them (see below). Changing the name, description, photo, brand, model or category of an approved listing sends it back for a quick review; price and stock changes go live at once.
3. **Get verified (optional but recommended).** On Profile, upload a photo of an NID or trade licence. Once an admin verifies it, every listing shows a Verified owner badge.
4. **Run rentals** from My Equipment Rental: record the handover by entering the renter's pickup code and adding photos, then record the return with the renter's return code and photos. At return, refund the deposit in full or claim part of it for damage with a written reason; the rest goes back to the renter's card straight away. The claimed amount is held until the renter accepts it, 48 hours pass without a reply, or an admin decides a dispute. Rentals not returned within 3 days of the end date are marked Overdue; the owner can still record the return, or an admin settles it.
5. **Track the business** on the Overview: listings, completed rentals, earnings, deposits held, monthly earnings and utilisation per item.

### Admin

Admins are created only by another admin; nobody can sign up as one.

- **All Equipment:** approve or reject pending listings, edit or delete any listing.
- **Owner Verification:** review uploaded documents and verify or reject owners.
- **All Users:** search users, change roles between renter, owner and admin, and disable or enable accounts. Admins cannot change or disable their own account. Click a user to see their contact details, listings, rentals, spending and earnings.
- **All Rentals:** every booking with payment and rental status. A confirmed rental can be cancelled with a full refund to settle a dispute or an owner no-show.
- **Disputes:** disputed damage claims, each with the before and after photos, both explanations and the owner's claim record (completed rentals, claims made, claims overturned). The admin upholds the claim, refunds the renter, or splits it, with a note shown to both sides; any refund goes back to the card through Stripe. Overdue returns are settled here too: refund the deposit, or release some or all of it to the owner.
- **Overview:** platform analytics: users, equipment, bookings, pending approvals, completed rentals, revenue, monthly bookings and revenue, and bookings by category.

### Listing approval

| Status | Who sees it | What happens next |
|---|---|---|
| Pending | The owner and admins | An admin approves it or rejects it |
| Approved | Everyone | It is live on All Equipment and can be booked |
| Rejected | The owner and admins | The owner sees the admin's reason, edits the listing, and saving sends it back to Pending |

Owners cannot approve their own listings. Rejecting requires a reason so the owner knows what to fix.

If no category fits, the owner can name a new one in the form. The name is matched without regard to case or extra spaces, so "sports & fitness" joins the existing category instead of creating a duplicate. A new category stays private while its listing is pending; admins see a "New category" tag on that listing and can approve it or move the listing to an existing category. Once approved, the category appears on the home page, in the filters and in search.

### Owner verification

1. The owner uploads a document on Profile. The status becomes Pending.
2. An admin opens Owner Verification, views the document and verifies or rejects it with a note.
3. Verified: the owner and all of their listings show the Verified owner badge. Rejected: the owner sees the note and can upload a new document.

### Demo data and the nightly reset

While the site is in demo mode, listings, owners, rentals and reviews are sample data, marked as such on each listing. In the sample data, a varied set of listings with the clearest photos is given the most rentals and the newest dates, so the home page shows a good spread. The ranking code itself is unchanged: "Most rented this season" always sorts by real rental counts, and "Just listed" by the date a listing was added, so with real use the sections fill with real data. Every night at 2 am Dhaka time the sample data is rebuilt around the current date, so there are always upcoming rentals, rentals out now and a year of history, and anything the demo accounts changed is reset. At every reset the admin has work waiting:

- Owner Verification: BuildEasy Tools (sample trade licence) and Green Field Agro Hire (sample NID).
- All Equipment: three pending listings (motorised treadmill, 43 inch LED TV, plate compactor) and one rejected listing (business laptop).
- Disputes: a disputed claim on round banquet tables (burnt tablecloths) and an overdue 20 kVA generator.

The demo renter also has a ৳300 damage claim waiting on the deg cooking pots, so the accept and dispute flow can be tried from My Rentals.

## Architecture

```mermaid
flowchart LR
  user([Browser]) --> site["Next.js site<br/>Vercel, Mumbai"]
  site -- "Better Auth sessions<br/>and Google sign-in" --> db[("MongoDB Atlas")]
  site -- "REST with a short-lived JWT" --> api["Express API<br/>Vercel, Mumbai"]
  api -- "verifies the JWT with<br/>the site's public keys" --> site
  api --> db
  api -- "Checkout and refunds" --> stripe["Stripe"]
  stripe -- "webhook confirms payment" --> api
  api -- "photo uploads" --> imgbb["imgbb"]
  cron["Vercel cron, 2 am Dhaka"] -- "booking status job" --> api
```

The site signs people in with Better Auth and hands the browser a short-lived JWT. The API checks that token against the site's public keys, so the two apps never share a secret. Bookings are reserved inside a MongoDB transaction, which is what keeps stock from being double booked.

## Key features

- **Live stock that cannot be double booked.** Every listing knows how many units are booked on each day, including buffer days for cleaning. A booking is checked and held inside a MongoDB transaction, so two customers can never take the last 50 chairs at the same time. A test with 100 simultaneous requests proves it.
- **The full price before you pay.** Rental by the hour, day, week or month, the optional setup crew or operator, delivery and pickup, and the refundable deposit, all in taka with lakh formatting.
- **Stripe Checkout.** Items are held for 30 minutes while the customer pays. A Stripe webhook confirms the booking and records the transaction; abandoned checkouts release the stock.
- **Pickup and return codes.** Each booking has two random 6-digit codes that only the renter sees; the API never sends them to owners or admins (the only exception is sample bookings by sample renters, who cannot log in, so the demo can be tried). The owner must enter them to record the handover and the return, so photos are backed by proof that the renter was there. Codes are checked on the server, every attempt is counted before checking, and five wrong tries lock the booking for 15 minutes. The How it works page explains this under "Keeping both sides safe".
- **Deposit settlement with disputable damage claims.** The owner photographs the gear at handover and return, then refunds the deposit in full or claims part of it with a written reason. A claim is held, never paid out one-sidedly: the renter sees the before and after photos, can accept or dispute within 48 hours, and an admin decides disputes, with the owner's claim record in view. Refunds go back to the card through Stripe, and each refund can only happen once.
- **Overdue returns.** A rental not returned within 3 days of its end date is marked Overdue instead of auto-refunding the deposit, so an owner whose item never came back is protected. The owner can still record the return, or an admin settles it. A rental that was never handed over is cancelled with a full refund (an owner no-show).
- **Hourly rentals.** Excavators, threshers and photo booths are booked for one date and a number of hours, priced per hour and held for that day.
- **Suggested dates.** If an item is booked out, the booking form suggests the nearest dates that work.
- **Verified owners.** Owners upload an NID or trade licence; admins approve it from a queue and every listing gets a verified badge.
- **Three roles with their own dashboards.** Customers manage rentals, favorites and reviews. Owners add equipment, hand over and take back rentals, and see earnings and utilisation charts. Admins manage users and roles, approve or reject listings, monitor all rentals and see platform analytics.
- **Cancellation policies.** Flexible, moderate or strict, with the refund calculated automatically.
- **Invoices.** Every paid rental has an invoice with its own number, the line items, the deposit, the Stripe payment reference, any refunds and the net amount paid. The renter, the owner and admins can open it, and it prints cleanly to one A4 page or saves as a PDF from the browser.
- **Clickable dashboards.** Rental rows open a details panel, user rows open the account with its history, listing rows open the listing, and overview cards link to the page behind each number.
- **Overviews that say what to do next.** Every role has an overview with a 7 day, 30 day, 90 day or 12 month view: key numbers with the change against the period before, a sparkline and a note on how each is worked out, a "needs your attention" list (claims to answer, returns due, listings to review and so on) and a recent activity feed. The sidebar is grouped, shows the same counts as badges, and Ctrl K jumps to any page.
- **Tables built for work.** Users, equipment and rental tables sort by any main column on the server, say "Showing 1 to 15 of 270", and export the whole filtered list as CSV.
- **Demo or live with one switch.** The admin overview moves the site between demo and live. Live hides every sample listing and review, closes the demo accounts, drops the sample and test notes from the site, and counts only real records in admin numbers. Switching back brings the samples back exactly as they were.
- **Reviews only from completed rentals**, so every review comes from a real booking. Each listing shows a rating summary with a star breakdown and the latest three reviews (a swipeable row on phones), with a "Show all" window that filters by stars, so long review lists never push the rest of the page down.
- **Search, filters, sorting and pagination** on All Equipment, all done on the server: search by name or location, filter by category, district, rental type, price range and availability. Long category lists on the home page and in the filters can be searched and scrolled.
- **Fast where it counts.** The site and API run in Mumbai, next to the database. Public pages reuse API answers for a minute, the login is checked once per request and kept in a short-lived cookie, every dashboard and browse click shows a skeleton at once, and the home hero animates with CSS so it shows before any JavaScript runs.
- **Responsive from phones to very wide screens.** Content widens in steps (1280, 1408 and 1664 px) on large monitors, while the hero, page headers and footer span the full width; dashboards always use the full width.
- **Light and dark themes**, saved in local storage, and Framer Motion animations on the home page.

## Pages

- Public: Home, All Equipment, How it works, About, Photo credits, Login, Register
- Private: Equipment details with booking, payment success, invoice
- Customer dashboard: Overview, My Rentals, Favorites, Profile
- Owner dashboard: Overview, Add Equipment, My Equipment, My Equipment Rental, My Profile
- Admin dashboard: Overview, All Users, All Equipment, All Rentals, Owner Verification, Disputes, My Profile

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

## Tests

`npm test` runs the unit tests in `tests/` with Node's built-in test runner: taka formatting, booking date arithmetic, rental summaries, payment badges, category search, the demo and live site notes and the account rules. CI runs them, along with the typecheck and lint, on every push. The double-booking test lives in the [server repository](https://github.com/aksaN000/ayojon-server).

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

## License

Copyright (c) 2026 Aksan Gony Alif. All rights reserved.

The source code is public so it can be read and reviewed. Copying, modifying, redistributing or running it, in whole or in part, needs written permission.

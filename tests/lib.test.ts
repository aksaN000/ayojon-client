import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isBuiltInCategory, matchesCategory } from "../src/lib/categories";
import { daysInclusive } from "../src/lib/dates";
import { addDaysKey, formatDay, paymentBadge, perUnit, plural, rentalDates, rentalLength, taka } from "../src/lib/format";
import { imageSrc } from "../src/lib/images";
import { passwordSchema, registerSchema } from "../src/lib/schemas";
import { siteNote } from "../src/lib/site";
import { initials } from "../src/lib/utils";

describe("money", () => {
  it("is written in taka with lakh grouping and no paisa", () => {
    assert.equal(taka(2500000), "৳25,00,000");
    assert.equal(taka(99.6), "৳100");
  });

  it("shows the rental unit", () => {
    assert.equal(perUnit("hourly"), "/ hour");
    assert.equal(perUnit("monthly"), "/ month");
  });
});

describe("dates", () => {
  it("show a calendar day without shifting it by time zone", () => {
    assert.equal(formatDay("2026-12-25"), "25 Dec 2026");
  });

  it("add days across months, years and leap days", () => {
    assert.equal(addDaysKey("2026-12-31", 1), "2027-01-01");
    assert.equal(addDaysKey("2028-02-28", 1), "2028-02-29");
    assert.equal(addDaysKey("2026-03-01", -1), "2026-02-28");
  });

  it("count both the first and the last day", () => {
    assert.equal(daysInclusive("2026-12-20", "2026-12-20"), 1);
    assert.equal(daysInclusive("2026-12-30", "2027-01-02"), 4);
  });
});

describe("rental summaries", () => {
  const daily = { startDate: "2026-12-20", endDate: "2026-12-22", equipment: { rentalType: "daily" as const }, price: { days: 3, units: 3 } };
  const hourly = { startDate: "2026-12-20", endDate: "2026-12-20", equipment: { rentalType: "hourly" as const }, price: { days: 1, units: 5 } };

  it("count days for daily rentals and hours for hourly ones", () => {
    assert.equal(rentalLength(daily), "3 days");
    assert.equal(rentalLength(hourly), "5 hours");
  });

  it("show a range, or one day when it starts and ends the same day", () => {
    assert.equal(rentalDates(daily), "20 Dec 2026 to 22 Dec 2026");
    assert.equal(rentalDates(hourly), "20 Dec 2026");
  });

  it("use the singular for one", () => {
    assert.equal(plural(1, "chair"), "1 chair");
    assert.equal(plural(1500, "chair"), "1,500 chairs");
  });
});

describe("payment badges", () => {
  it("say partly refunded for a cancelled booking with a partial refund", () => {
    assert.equal(paymentBadge({ status: "cancelled", paymentStatus: "partially_refunded" }).label, "Partly refunded");
  });
});

describe("categories", () => {
  it("recognise the built-in ones in any case", () => {
    assert.ok(isBuiltInCategory("  power & generators "));
    assert.ok(!isBuiltInCategory("Spaceships"));
  });

  it("match a search by the start of any word", () => {
    assert.ok(matchesCategory("Power & Generators", "gen"));
    assert.ok(matchesCategory("Power & Generators", ""));
    assert.ok(!matchesCategory("Power & Generators", "xyz"));
  });
});

describe("site notes", () => {
  it("explain sample data and test payments only when they apply", () => {
    assert.equal(siteNote({ mode: "demo", testPayments: true }), "Listings, owners and reviews are sample data. Payments run in Stripe test mode, so no real money moves.");
    assert.equal(siteNote({ mode: "live", testPayments: true }), "Payments run in Stripe test mode, so no real money moves.");
    assert.equal(siteNote({ mode: "live", testPayments: false }), null);
  });
});

describe("images", () => {
  it("serve bundled photos from the site and leave other links alone", () => {
    assert.equal(imageSrc("https://ayojon-rentals.vercel.app/gear/chairs.jpg"), "/gear/chairs.jpg");
    assert.equal(imageSrc("https://i.ibb.co/abc/photo.jpg"), "https://i.ibb.co/abc/photo.jpg");
    assert.equal(imageSrc("not a url"), "not a url");
  });
});

describe("accounts", () => {
  it("show up to two initials", () => {
    assert.equal(initials("Nusrat Jahan"), "NJ");
    assert.equal(initials("  farhan   kabir chowdhury "), "FK");
    assert.equal(initials("Farhan"), "F");
  });

  it("need a strong enough password and a role", () => {
    assert.ok(!passwordSchema.safeParse("lowercase1").success);
    const account = { name: "Nusrat", email: "n@example.com", photoURL: "https://example.com/n.jpg", password: "Secret1" };
    assert.ok(registerSchema.safeParse({ ...account, accountType: "owner" }).success);
    assert.ok(!registerSchema.safeParse({ ...account, accountType: "admin" }).success);
  });
});

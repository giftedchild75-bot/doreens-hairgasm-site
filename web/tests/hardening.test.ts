import { describe, it, expect, beforeAll } from "vitest";
import { eq } from "drizzle-orm";
import { checkoutInput, nationwideId, seededDb, variantFor } from "./helpers";
import type { Db } from "@/db/client";
import { orders, productVariants } from "@/db/schema";
import { createOrder } from "@/server/orders";
import { setDbForTesting } from "@/db/client";
import { POST as quotePost } from "@/app/api/cart/quote/route";

let db: Db;
beforeAll(async () => {
  db = await seededDb();
});

describe("checkout double-submit (audit F13)", () => {
  it("two simultaneous requests with the same key produce one order, not an error", async () => {
    const v = await variantFor(db, "alicia");
    const input = checkoutInput([{ variantId: v.id, quantity: 1 }], await nationwideId(db));
    const [a, b] = await Promise.all([createOrder(db, input), createOrder(db, input)]);
    expect(a.order.id).toBe(b.order.id);
    expect(await db.select().from(orders).where(eq(orders.checkoutKey, input.checkoutKey))).toHaveLength(1);
  });
});

describe("cart quote rate limits (audit F12)", () => {
  const quote = (ip: string, body: Record<string, unknown>) =>
    quotePost(new Request("http://localhost:3000/api/cart/quote", { method: "POST", headers: { "content-type": "application/json", "x-forwarded-for": ip }, body: JSON.stringify(body) }));

  it("limits discount-code checks per visitor more tightly than plain quotes", async () => {
    setDbForTesting(db);
    const v = await variantFor(db, "alicia");
    const lines = [{ variantId: v.id, quantity: 1 }];
    const statuses: number[] = [];
    for (let i = 0; i < 31; i++) statuses.push((await quote("203.0.113.7", { lines, couponCode: `GUESS${i}` })).status);
    expect(statuses.slice(0, 30).every((s) => s === 200)).toBe(true);
    expect(statuses[30]).toBe(429);
    // a different visitor, and quotes without a code, are unaffected
    expect((await quote("203.0.113.8", { lines, couponCode: "GUESS" })).status).toBe(200);
    expect((await quote("203.0.113.7", { lines })).status).toBe(200);
  });
});

describe("per-account sign-in limits (audit F14)", () => {
  it("blocks one account after repeated attempts, whatever IP they come from, without touching other accounts", async () => {
    const { accountLoginAllowed } = await import("@/server/ratelimit");
    const now = new Date("2026-11-26T10:00:00Z");
    for (let i = 0; i < 10; i++) expect(await accountLoginAllowed(db, "customer", "Target@Example.com", now)).toBe(true);
    expect(await accountLoginAllowed(db, "customer", "target@example.com", now)).toBe(false);
    expect(await accountLoginAllowed(db, "customer", "someone-else@example.com", now)).toBe(true);
    for (let i = 0; i < 8; i++) expect(await accountLoginAllowed(db, "admin", "owner@example.com", now)).toBe(true);
    expect(await accountLoginAllowed(db, "admin", "owner@example.com", now)).toBe(false);
    expect(await accountLoginAllowed(db, "customer", "owner@example.com", now)).toBe(true); // separate counters
  });
});

describe("abandoned checkouts release stock promptly (audit F6)", () => {
  it("housekeeping expires unpaid orders past the window, at most once per 15 minutes", async () => {
    const { runHousekeepingIfDue } = await import("@/server/housekeeping");
    const v = await variantFor(db, "nelly-gold");
    await db.update(productVariants).set({ stockQuantity: 3 }).where(eq(productVariants.id, v.id));
    const { order } = await createOrder(db, checkoutInput([{ variantId: v.id, quantity: 1 }], await nationwideId(db)));
    expect((await variantFor(db, "nelly-gold")).stockQuantity).toBe(2);
    const later = new Date(Date.now() + 2 * 3600_000); // past the 60-minute reservation
    const first = await runHousekeepingIfDue(db, later);
    expect(first?.cancelled).toBeGreaterThanOrEqual(1);
    const [o] = await db.select().from(orders).where(eq(orders.id, order.id));
    expect(o.status).toBe("cancelled");
    expect((await variantFor(db, "nelly-gold")).stockQuantity).toBe(3);
    expect(await runHousekeepingIfDue(db, later)).toBeNull(); // throttled
  });
});

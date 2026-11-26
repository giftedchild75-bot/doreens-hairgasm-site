import { describe, it, expect, beforeAll } from "vitest";
import { eq } from "drizzle-orm";
import { checkoutInput, nationwideId, seededDb, variantFor } from "./helpers";
import type { Db } from "@/db/client";
import { orders } from "@/db/schema";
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

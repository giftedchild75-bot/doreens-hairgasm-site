import { describe, it, expect, beforeAll } from "vitest";
import { eq } from "drizzle-orm";
import { checkoutInput, nationwideId, seededDb, variantFor } from "./helpers";
import type { Db } from "@/db/client";
import { orders } from "@/db/schema";
import { createOrder } from "@/server/orders";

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

import { describe, it, expect, beforeAll } from "vitest";
import { seededDb, variantFor } from "./helpers";
import type { Db } from "@/db/client";
import { listAllPrices, saveBulkPrices } from "@/server/admin";

let db: Db;
beforeAll(async () => {
  db = await seededDb();
});

const row = (id: string, price: string, sale = "") => ({ id, price, sale });

describe("bulk prices page", () => {
  it("lists every option with its product", async () => {
    const all = await listAllPrices(db);
    expect(all.length).toBeGreaterThan(40);
    expect(all.some((r) => r.kind === "service")).toBe(true);
  });

  it("saves only changed rows, accepts commas, and writes naira as kobo", async () => {
    const v = await variantFor(db, "alicia");
    const other = await variantFor(db, "kira");
    const n = await saveBulkPrices(db, null as unknown as string, [row(v.id, "72,500"), row(other.id, String(other.priceKobo / 100))]);
    expect(n).toBe(1);
    expect((await variantFor(db, "alicia")).priceKobo).toBe(7_250_000);
  });

  it("refuses a sale price that isn't lower, and saves nothing when any row is wrong", async () => {
    const a = await variantFor(db, "alicia");
    const k = await variantFor(db, "kira");
    await expect(saveBulkPrices(db, null as unknown as string, [row(k.id, "1000"), row(a.id, "50000", "60000")])).rejects.toThrow(/sale price must be lower/);
    expect((await variantFor(db, "kira")).priceKobo).toBe(k.priceKobo);
    await expect(saveBulkPrices(db, null as unknown as string, [row(a.id, "")])).rejects.toThrow(/enter a price/);
  });
});

import { describe, it, expect, beforeAll } from "vitest";
import { asc, eq } from "drizzle-orm";
import { createTestDb, type Db } from "@/db/client";
import { products, productVariants } from "@/db/schema";
import { seedCatalog } from "@/server/seed";
import { STORE_CATALOG } from "@/catalog/store-catalog";
import fs from "node:fs";
import path from "node:path";

let db: Db;
beforeAll(async () => {
  db = await createTestDb();
  await seedCatalog(db, STORE_CATALOG);
});

const variantsOf = async (slug: string) => {
  const [p] = await db.select().from(products).where(eq(products.slug, slug));
  const vs = await db.select().from(productVariants).where(eq(productVariants.productId, p.id)).orderBy(asc(productVariants.position));
  return { p, vs };
};

describe("owner's catalogue", () => {
  it("contains only the owner's current products and services (the 41-wig range is retired)", async () => {
    const names = (await db.select({ n: products.name }).from(products)).map((r) => r.n).sort();
    expect(names).toEqual([
      "13x4 Swiss Frontal Lace", "13x6 HD Frontal Lace 22\"", "Bouncy Curls Styling", "Bouncy Ponytail & Swiss Lace Combo", "Colored Bone Straight 5x5 Closure", "Deepwave Ponytail & Swiss Lace Frontal Combo", "Futura Wig",
      "Hair Installation", "Hairline Customisation", "Messy Bun & Swiss Frontal Combo", "Pixie Curls Fringe", "Pixie Cut Wig", "SDD Bob Wig (Factory Wig)", "SDD Bounce FW 5x5", "SDD Factory-Made Pixie Curls", "SDD Pixie Curls",
      "SDD Vietnam Bone Straight 2x6 Closure Fringe", "SDD Vietnamese Bone Straight", "Straightening Service", "Tiwa Wig",
    ]);
  });

  it("lists her service menu (2026-11-24) with her prices exactly", async () => {
    const menu = async (slug: string) => (await variantsOf(slug)).vs.map((v) => [v.title, v.priceKobo / 100]);
    expect(await menu("hair-installation")).toEqual([["With hairline", 35000], ["With edges", 29000], ["5x5 install", 25000], ["Braided wig install", 18000]]);
    expect(await menu("straightening-service")).toEqual([
      ["Short hair", 4000], ["Long hair", 5000], ["2x6 hair with 5x5 styling — short", 6000], ["2x6 hair with 5x5 styling — long", 8000], ["Frontal", 12000],
    ]);
    // her "Curling service" list, 2026-11-29
    expect(await menu("pixie-deepwave-curls-styling")).toEqual([
      ["5x5 hair — short bounce", 10000], ["5x5 hair — long bounce", 12000], ["Frontal hair — short bounce", 12000],
      ["Frontal hair — long bounce", 14000], ["Heatless curls — short hair", 8000], ["Heatless curls — long hair", 10000],
    ]);
    expect(await menu("hairline-customisation")).toEqual([["Frontal unit", 18000], ["Closure unit", 15000]]);
    for (const slug of ["hair-installation", "straightening-service", "pixie-deepwave-curls-styling", "hairline-customisation"]) {
      const { p } = await variantsOf(slug);
      expect([p.kind, p.status]).toEqual(["service", "published"]);
    }
  });

  it("applies her 2026-12-03 photo corrections (crossed-out stand-ins gone, her own albums in)", () => {
    const svc = (name: string) => STORE_CATALOG.find((i) => i.name === name)!;
    const urls = (name: string) => svc(name).images.map((i) => i.url);
    const crossedOut = ["/assets/products/product-straightening-service.jpg", "/assets/products/product-custom-install.jpg", "/assets/services/curls-styling-book-appointment.jpg"];
    for (const i of STORE_CATALOG) for (const u of i.images.map((x) => x.url)) expect(crossedOut).not.toContain(u);
    expect(svc("Bouncy Curls Styling").slug).toBe("pixie-deepwave-curls-styling");
    expect(urls("Hair Installation").slice(0, 2)).toEqual(["/assets/services/install-fringe-styled.jpg", "/assets/services/install-no-filter-clean.jpg"]);
    expect(urls("Hair Installation")).toContain("/assets/services/install-curly-book-appointment.jpg");
    expect(urls("Hairline Customisation").slice(0, 2)).toEqual(["/assets/services/hairline-1.jpg", "/assets/services/hairline-2.jpg"]);
    for (const i of STORE_CATALOG) for (const u of i.images.map((x) => x.url)) expect(fs.existsSync(path.join("public", u))).toBe(true);
  });

  it("adds her 2026-11-26 posts with her prices exactly", async () => {
    const menu = async (slug: string) => (await variantsOf(slug)).vs.map((v) => [v.title, v.priceKobo / 100]);
    expect(await menu("sdd-factory-made-pixie-curls")).toEqual([['10"', 110000], ['12"', 130000], ['14"', 158000], ['16"', 170000], ['18"', 195000], ['20"', 220000]]);
    expect(await menu("13x6-hd-frontal-lace-22")).toEqual([['22" · 400g', 655000]]);
  });

  it("uses her prices exactly", async () => {
    const pixie = await variantsOf("sdd-pixie-curls");
    expect(pixie.vs.map((v) => [v.title, v.priceKobo / 100])).toEqual([
      ['12"', 170000], ['14"', 195000], ['16"', 220000], ['18"', 250000], ['20"', 300000], ['22"', 350000], ['24"', 420000], ['26"', 445000],
    ]);
    const lace = await variantsOf("13x4-swiss-frontal-lace");
    expect(lace.vs.map((v) => [v.title, v.priceKobo / 100])).toEqual([['12"', 30000], ['14"', 35000], ['16"', 45000], ['18"', 55000]]);
    expect((await variantsOf("futura-wig")).vs.map((v) => [v.color, v.priceKobo / 100])).toEqual([["Burgundy", 70000], ["Black", 70000], ["Brown", 70000]]);
    const vbs = await variantsOf("sdd-vietnamese-bone-straight");
    expect(vbs.vs.find((v) => v.color === "Black")!.priceKobo / 100).toBe(140000);
    expect(vbs.vs.filter((v) => v.color !== "Black").every((v) => v.priceKobo / 100 === 155000)).toBe(true);
    expect(vbs.vs).toHaveLength(9);
    // her "5by5 bounce" list, 2026-11-29
    expect((await variantsOf("sdd-bounce-fw-5x5")).vs.map((v) => [v.title, v.priceKobo / 100])).toEqual([['16"', 160000], ['18"', 195000], ['22"', 220000]]);
    expect((await variantsOf("colored-bone-straight-5x5-closure")).vs.map((v) => [v.title, v.priceKobo / 100])).toEqual([
      ['18"', 300000], ['20"', 330000], ['22"', 370000], ['24"', 415000], ['26"', 440000], ['28"', 500000],
    ]);
    expect((await variantsOf("tiwa-wig")).vs.map((v) => [v.color, v.priceKobo / 100])).toEqual([["Blonde", 45000], ["Black", 45000], ["Orange", 45000], ["Brown", 45000], ["Burgundy", 45000]]);
    expect((await variantsOf("pixie-cut-wig")).vs.map((v) => [v.color, v.priceKobo / 100])).toEqual([["Black", 26000]]);
    expect((await variantsOf("deepwave-ponytail-swiss-lace-frontal-combo")).vs[0].priceKobo).toBe(5_800_000);
    expect((await variantsOf("messy-bun-swiss-frontal-combo")).vs[0].priceKobo).toBe(5_500_000);
    const fringe = await variantsOf("sdd-vietnam-bone-straight-2x6-closure-fringe");
    expect(fringe.vs.map((v) => [v.color, v.priceKobo / 100])).toEqual([
      ["Cajun", 290000], ["Chestnut brown", 290000], ["Burgundy", 290000], ["Black", 290000], ["Blonde", 290000],
    ]);
    const bob = await variantsOf("sdd-bob-wig-factory-wig");
    expect(bob.vs).toHaveLength(12);
    expect(bob.vs.every((v) => v.priceKobo === 9_800_000 && v.lengthInches === 10)).toBe(true);
    expect((await variantsOf("pixie-curls-fringe")).vs.map((v) => [v.title, v.priceKobo / 100])).toEqual([['14"', 158000]]);
    expect((await variantsOf("bouncy-ponytail-swiss-lace-combo")).vs[0].priceKobo).toBe(7_000_000);
  });

  it("does not create buyable options she gave no price for", async () => {
    const pixie = await variantsOf("sdd-pixie-curls");
    expect(pixie.vs.every((v) => v.color === "Black")).toBe(true);
    const lace = await variantsOf("13x4-swiss-frontal-lace");
    expect(lace.vs.some((v) => /13x6/i.test(v.title))).toBe(false);
  });

  it("keeps products without photos hidden as drafts and leaves stock untracked", async () => {
    const all = await db.select().from(products);
    for (const p of all) {
      const item = STORE_CATALOG.find((i) => i.name === p.name)!;
      expect(p.status, p.name).toBe(item.images.length ? "published" : "draft");
    }
    expect((await db.select().from(productVariants)).every((v) => v.stockQuantity === null)).toBe(true);
  });

  it("only references photos that exist in the site", () => {
    for (const item of STORE_CATALOG) {
      for (const img of item.images) expect(fs.existsSync(path.join(process.cwd(), "public", img.url)), img.url).toBe(true);
    }
  });
});

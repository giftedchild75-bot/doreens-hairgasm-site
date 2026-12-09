/**
 * Bring an already-seeded database in line with src/catalog/store-catalog.ts.
 *
 *   npx tsx scripts/sync-catalog.ts           -> dry run: prints what would change
 *   npx tsx scripts/sync-catalog.ts --apply   -> writes it
 *
 * Matching is by product slug (from the name) and, within a product, by option title.
 * - new products are created (published when they have a photo)
 * - existing products get their text, specs, photos and option prices updated
 * - options no longer in the catalogue are switched OFF (is_active = false), never
 *   deleted, so past orders keep their link to what was bought
 * Products in the database but not in the catalogue are left alone (and reported).
 */
import { and, eq } from "drizzle-orm";
import { getDb } from "../src/db/client";
import { categories, productImages, products, productVariants } from "../src/db/schema";
import { CATEGORIES, type CatalogItem, type CategoryKey } from "../src/server/seed";
import { STORE_CATALOG } from "../src/catalog/store-catalog";
import { slugify } from "../src/lib/slug";
import { nairaToKobo } from "../src/lib/money";

const apply = process.argv.includes("--apply");
const db = await getDb();
const log: string[] = [];

async function categoryId(key: CategoryKey) {
  const slug = slugify(CATEGORIES[key].name);
  const [c] = await db.select().from(categories).where(eq(categories.slug, slug)).limit(1);
  if (c) return c.id;
  log.push(`+ category ${slug}`);
  if (!apply) return "dry-run";
  const [n] = await db.insert(categories).values({ slug, ...CATEGORIES[key] }).returning();
  return n.id;
}

const sku = (slug: string, item: CatalogItem, title: string) =>
  `DH-${slug.toUpperCase()}${item.variants.length > 1 ? `-${slugify(title).toUpperCase()}` : ""}`;

const seen = new Set<string>();
for (const [i, item] of STORE_CATALOG.entries()) {
  const slug = item.slug ?? slugify(item.name);
  seen.add(slug);
  const [p] = await db.select().from(products).where(eq(products.slug, slug)).limit(1);
  const catId = await categoryId(item.category);
  const fields = {
    name: item.name,
    description: item.description,
    kind: item.kind,
    categoryId: catId,
    texture: item.texture ?? null,
    lengthGroup: item.lengthGroup ?? null,
    colorFamily: item.colorFamily ?? null,
    specs: item.specs,
    sortOrder: i,
  };

  if (!p) {
    const publishable = item.images.length > 0;
    log.push(`+ product ${slug} (${item.variants.length} options, ${item.images.length} photos)`);
    if (!apply) continue;
    const [n] = await db
      .insert(products)
      .values({ slug, ...fields, status: publishable ? "published" : "draft", publishedAt: publishable ? (item.publishedAt ?? new Date()) : null, createdAt: item.publishedAt ?? new Date() })
      .returning();
    if (item.images.length) await db.insert(productImages).values(item.images.map((img, pos) => ({ productId: n.id, url: img.url, alt: img.alt, position: pos })));
    await db.insert(productVariants).values(
      item.variants.map((v, pos) => ({ productId: n.id, sku: sku(slug, item, v.title), title: v.title, priceKobo: nairaToKobo(v.price), lengthInches: v.lengthInches ?? null, color: v.color ?? null, laceType: v.laceType ?? null, stockQuantity: null, position: pos })),
    );
    continue;
  }

  // text / specs
  const changed = (["name", "description", "texture", "lengthGroup", "colorFamily"] as const).filter((k) => (p[k] ?? null) !== (fields[k] ?? null));
  if (JSON.stringify(p.specs) !== JSON.stringify(item.specs)) changed.push("specs" as never);
  if (p.sortOrder !== i) changed.push("sortOrder" as never);
  if (changed.length) {
    log.push(`~ ${slug}: ${changed.join(", ")}`);
    if (apply) await db.update(products).set(fields).where(eq(products.id, p.id));
  }

  // photos: replace the set when it differs
  const imgs = await db.select().from(productImages).where(eq(productImages.productId, p.id)).orderBy(productImages.position);
  if (JSON.stringify(imgs.map((x) => x.url)) !== JSON.stringify(item.images.map((x) => x.url))) {
    log.push(`~ ${slug}: photos ${imgs.length} -> ${item.images.length}`);
    if (apply) {
      await db.delete(productImages).where(eq(productImages.productId, p.id));
      if (item.images.length) await db.insert(productImages).values(item.images.map((img, pos) => ({ productId: p.id, url: img.url, alt: img.alt, position: pos })));
    }
  }

  // options
  const vars = await db.select().from(productVariants).where(eq(productVariants.productId, p.id));
  const want = new Set(item.variants.map((v) => v.title));
  for (const [pos, v] of item.variants.entries()) {
    const cur = vars.find((x) => x.title === v.title);
    const values = { priceKobo: nairaToKobo(v.price), lengthInches: v.lengthInches ?? null, color: v.color ?? null, laceType: v.laceType ?? null, position: pos, isActive: true };
    if (!cur) {
      log.push(`  + ${slug} option "${v.title}" ₦${v.price.toLocaleString()}`);
      if (apply) {
        // a retired option with the same SKU may exist: reuse a unique SKU
        let s = sku(slug, item, v.title);
        const [clash] = await db.select({ id: productVariants.id }).from(productVariants).where(eq(productVariants.sku, s)).limit(1);
        if (clash) s = `${s}-${Date.now().toString(36).toUpperCase()}`;
        await db.insert(productVariants).values({ productId: p.id, sku: s, title: v.title, stockQuantity: null, ...values });
      }
    } else if (cur.priceKobo !== values.priceKobo || !cur.isActive || cur.position !== pos || (cur.lengthInches ?? null) !== values.lengthInches || (cur.color ?? null) !== values.color || (cur.laceType ?? null) !== values.laceType) {
      log.push(`  ~ ${slug} option "${v.title}" ₦${(cur.priceKobo / 100).toLocaleString()} -> ₦${v.price.toLocaleString()}${cur.isActive ? "" : " (re-enabled)"}`);
      if (apply) await db.update(productVariants).set(values).where(eq(productVariants.id, cur.id));
    }
  }
  for (const x of vars.filter((x) => x.isActive && !want.has(x.title))) {
    log.push(`  - ${slug} option "${x.title}" switched off`);
    if (apply) await db.update(productVariants).set({ isActive: false }).where(and(eq(productVariants.id, x.id), eq(productVariants.productId, p.id)));
  }
}

const extra = (await db.select({ slug: products.slug }).from(products)).filter((r) => !seen.has(r.slug));
if (extra.length) log.push(`(left alone, not in catalogue: ${extra.map((r) => r.slug).join(", ")})`);

console.log(log.length ? log.join("\n") : "Already in sync.");
console.log(apply ? "\nApplied." : "\nDry run — nothing written. Re-run with --apply.");
process.exit(0);

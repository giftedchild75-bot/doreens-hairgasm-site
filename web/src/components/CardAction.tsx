"use client";
import Link from "next/link";
import { useState } from "react";
import { useBag } from "./CartProvider";
import { track } from "./track";
import type { ProductCard } from "@/server/catalog";

/** The pill button under each product card: add straight to the bag when there is
 *  only one option, otherwise go to the product page to choose length or colour. */
export function CardAction({ p }: { p: ProductCard }) {
  const bag = useBag();
  const [added, setAdded] = useState(false);
  if (p.kind === "service") return <Link className="card-cta" href="/services">Book now</Link>;
  if (!p.inStock) return <Link className="card-cta" href={`/products/${p.slug}`}>Sold out</Link>;
  if (!p.quickAdd) return <Link className="card-cta" href={`/products/${p.slug}`}>Choose options</Link>;
  const { variantId, title } = p.quickAdd;
  return (
    <button
      type="button"
      className="card-cta"
      aria-live="polite"
      onClick={() => {
        bag.add({ variantId, quantity: 1, slug: p.slug, name: p.name, variantTitle: title, image: p.image?.url ?? null });
        track("add_to_cart", { slug: p.slug, variant: title, quantity: 1, from: "card" }, p.id);
        setAdded(true);
        setTimeout(() => setAdded(false), 2200);
      }}
    >
      {added ? "Added ✓" : "Add to cart"}
    </button>
  );
}

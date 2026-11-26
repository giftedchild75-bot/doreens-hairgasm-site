"use client";
import Link from "next/link";
import { Children, useState, type ReactNode } from "react";

/** Shows the first `initial` cards, then reveals `step` more per tap. Once all are
 *  showing, the button becomes a link to the full shop. */
export function LoadMore({ children, initial = 6, step = 6, allHref }: { children: ReactNode; initial?: number; step?: number; allHref: string }) {
  const items = Children.toArray(children);
  const [shown, setShown] = useState(initial);
  return (
    <>
      <div className="grid-products">{items.slice(0, shown)}</div>
      <p className="load-more">
        {shown < items.length ? (
          <button type="button" className="btn btn-primary" onClick={() => setShown((n) => n + step)}>Load more</button>
        ) : (
          <Link className="btn btn-primary" href={allHref}>See everything in the shop</Link>
        )}
      </p>
    </>
  );
}

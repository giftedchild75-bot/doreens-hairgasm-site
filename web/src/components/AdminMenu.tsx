"use client";
/**
 * Admin menu. On a computer it is the full sidebar. On a phone it collapses to one bar,
 * "Menu · <this page>", so the owner lands on the page content instead of a wall of links; it
 * closes itself after she picks a page. The current page is marked for screen readers.
 */
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function AdminMenu({ items }: { items: [string, string][] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const current = [...items].sort((a, b) => b[0].length - a[0].length).find(([href]) => pathname === href || pathname.startsWith(href + "/"));
  return (
    <>
      <button type="button" className="admin-menu__toggle" aria-expanded={open} aria-controls="admin-menu-links" onClick={() => setOpen((o) => !o)}>
        <span>Menu</span>
        <span className="admin-menu__here">{current?.[1] ?? "Admin"}</span>
        <span aria-hidden="true" className="admin-menu__chev">{open ? "▴" : "▾"}</span>
      </button>
      <nav id="admin-menu-links" className={`admin-menu__links${open ? " is-open" : ""}`} aria-label="Admin">
        {items.map(([href, label]) => (
          <Link key={href} href={href} aria-current={current?.[0] === href ? "page" : undefined} onClick={() => setOpen(false)}>{label}</Link>
        ))}
        <Link href="/" target="_blank">View store ↗</Link>
      </nav>
    </>
  );
}

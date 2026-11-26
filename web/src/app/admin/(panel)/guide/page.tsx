/*
 * "How to use": the owner's first-time guide inside the admin. Plain steps, one task per
 * section, written for a phone, using the real button names. Owner-only tasks are hidden
 * from staff (they can't open those pages anyway).
 */
import Link from "next/link";
import { requireAdmin } from "@/server/auth";

export const metadata = { title: "How to use" };

function Task({ title, open, children }: { title: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details className="panel guide-task" open={open}>
      <summary>{title}</summary>
      <div className="guide-body">{children}</div>
    </details>
  );
}

export default async function Guide() {
  const me = await requireAdmin();
  const owner = me.role === "owner";
  const titles = [
    "Put the admin on your phone's home screen",
    "Post new photos of a wig or a service",
    ...(owner ? ["Change prices"] : []),
    "Add a new wig, combo or frontal",
    "Add or change a salon service",
    "Hide a piece that's sold out",
    "Prepare and send an order",
    ...(owner ? ["Check how the business is doing", "Give a refund or a discount code"] : []),
  ];
  const t = (s: string) => `${titles.indexOf(s) + 1}. ${s}`;
  return (
    <>
      <h1>How to use</h1>
      <p className="muted">
        Everything for running the shop from your phone, one task at a time. Tap a task to open it. Every change is
        written in the <Link className="link" href="/admin/audit">Audit log</Link>, so nothing is lost.
      </p>

      <Task title={t("Put the admin on your phone's home screen")} open>
        <ol>
          <li><strong>Android (Chrome):</strong> while signed in here, tap <strong>⋮</strong> (top right) → <strong>Install app</strong> (or <strong>Add to Home screen</strong>) → <strong>Install</strong>.</li>
          <li><strong>iPhone:</strong> open this page in <strong>Safari</strong>, tap <strong>Share</strong> → <strong>Add to Home Screen</strong> → <strong>Add</strong>.</li>
          <li>From now on, tap the <strong>Hairgasm Admin</strong> icon. It opens straight here.</li>
        </ol>
        <p className="muted small">On a phone, the <strong>Menu</strong> bar at the top opens every page and shows the page you&apos;re on.</p>
      </Task>

      <Task title={t("Post new photos of a wig or a service")}>
        <ol>
          <li>Open <Link className="link" href="/admin/products">Products &amp; photos</Link> and tap the wig or service.</li>
          <li>Under <strong>Photos</strong>, tap the photo box and choose up to 8 photos from your gallery (or take one).</li>
          <li>Tap <strong>Upload photos</strong>. They appear on the site straight away.</li>
          <li>The <strong>first</strong> photo is the one shoppers see first. Use <strong>←</strong> and <strong>→</strong> to change the order, and <strong>✕</strong> to remove a photo you don&apos;t like.</li>
        </ol>
      </Task>

      {owner && (
        <Task title={t("Change prices")}>
          <ol>
            <li>Open <Link className="link" href="/admin/prices">Prices</Link>. Every wig, combo, frontal and service is on one page.</li>
            <li>Type the new amount in naira, e.g. <strong>35000</strong>. For a sale, type the lower price in <strong>Sale price</strong>; leave it empty for no sale.</li>
            <li>Tap <strong>Save all prices</strong> once at the bottom. If something is wrong, nothing is saved and the message tells you which line to fix.</li>
          </ol>
        </Task>
      )}

      <Task title={t("Add a new wig, combo or frontal")}>
        <ol>
          <li>Open <Link className="link" href="/admin/products">Products &amp; photos</Link> → <strong>New product</strong>.</li>
          <li>Fill in the <strong>Name</strong> and <strong>Description</strong>, choose <strong>Type: Product (sold online)</strong> and a <strong>Category</strong>, then tap <strong>Create product</strong>.</li>
          <li>On the next page, under <strong>Options, pricing &amp; stock</strong>, add each length or colour with its price and tap <strong>Add option</strong>.</li>
          <li>Upload its photos, set <strong>Status</strong> to <strong>Published</strong> and tap <strong>Save product</strong>. It is now on the site.</li>
        </ol>
        <p className="muted small">Tick <strong>Featured on homepage</strong> to show it near the top of the homepage.</p>
      </Task>

      <Task title={t("Add or change a salon service")}>
        <ol>
          <li>Services work like products: open <Link className="link" href="/admin/products">Products &amp; photos</Link> → <strong>New product</strong> and choose <strong>Type: Service (booked on WhatsApp)</strong>.</li>
          <li>Each option is one line of the price list on the <Link className="link" href="/services" target="_blank">Services page</Link>, for example <em>With hairline · ₦35,000</em>.</li>
          <li>Up to 5 photos show beside each service. Put your best work first.</li>
          <li>Customers tap <strong>Book on WhatsApp</strong>, so bookings come to your WhatsApp as before.</li>
        </ol>
      </Task>

      <Task title={t("Hide a piece that's sold out")}>
        <ol>
          <li>Open the piece in <Link className="link" href="/admin/products">Products &amp; photos</Link>.</li>
          <li>Set <strong>Status</strong> to <strong>Draft (hidden)</strong> and tap <strong>Save product</strong>. Set it back to <strong>Published</strong> when it&apos;s back in stock.</li>
          <li>To hide just one length or colour, open that option, untick <strong>Available</strong> and tap <strong>Save option</strong>.</li>
        </ol>
      </Task>

      <Task title={t("Prepare and send an order")}>
        <ol>
          <li>Open <Link className="link" href="/admin/orders">Orders</Link> and tap an order&apos;s reference.</li>
          <li>Move a paid order along one step at a time: <strong>Mark processing</strong> (you&apos;re preparing it) → <strong>Mark shipped</strong> → <strong>Mark delivered</strong>.</li>
          <li>&ldquo;Paid&rdquo; is set only by a confirmed Paystack payment, never by hand.</li>
        </ol>
      </Task>

      {owner && (
        <Task title={t("Check how the business is doing")}>
          <ol>
            <li><Link className="link" href="/admin">Dashboard</Link> shows sales, orders, bestsellers and anything low on stock. Change the period and tap <strong>Update</strong>.</li>
            <li>A red <strong>attention</strong> badge means a payment didn&apos;t match. Open the order to see why.</li>
          </ol>
        </Task>
      )}

      {owner && (
        <Task title={t("Give a refund or a discount code")}>
          <ol>
            <li><strong>Refund:</strong> open the order → <strong>Issue a refund</strong> → enter the amount → <strong>Refund via Paystack</strong>. The money goes back to the customer.</li>
            <li><strong>Discount:</strong> open <Link className="link" href="/admin/coupons">Discounts</Link>, fill in the code and amount, then <strong>Create code</strong>. Share the code with customers on WhatsApp.</li>
          </ol>
        </Task>
      )}
    </>
  );
}

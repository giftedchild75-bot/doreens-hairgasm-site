import type { Metadata } from "next";
import "../admin.css";
import { requireAdmin } from "@/server/auth";
import { adminLogoutAction } from "../actions";
import { AdminMenu } from "@/components/AdminMenu";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

const NAV: [string, string][] = [
  ["/admin", "Dashboard"],
  ["/admin/guide", "How to use"],
  ["/admin/orders", "Orders"],
  ["/admin/products", "Products & photos"],
  ["/admin/prices", "Prices"],
  ["/admin/categories", "Categories"],
  ["/admin/customers", "Customers"],
  ["/admin/coupons", "Discounts"],
  ["/admin/shipping", "Delivery"],
  ["/admin/settings", "Store settings"],
  ["/admin/audit", "Audit log"],
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const a = await requireAdmin();
  return (
    <div className="admin">
      <aside className="admin-side">
        <div className="brand">Doreen&apos;s Hairgasm · Admin</div>
        <AdminMenu items={NAV} />
        <div className="who">{a.name} · {a.role}</div>
        <form action={adminLogoutAction}><button>Sign out</button></form>
      </aside>
      <main className="admin-main">{children}</main>
    </div>
  );
}

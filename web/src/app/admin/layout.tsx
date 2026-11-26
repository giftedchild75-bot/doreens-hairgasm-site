/*
 * Owner app: the admin can be installed on a phone's home screen ("Install app" / "Add to Home
 * Screen"). The manifest is linked only under /admin, so it opens straight to the dashboard and
 * shoppers browsing the store are never offered an app that lands on a login page.
 */
import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  manifest: "/admin.webmanifest",
  appleWebApp: { capable: true, title: "Hairgasm Admin", statusBarStyle: "black-translucent" },
  icons: { apple: "/brand/apple-touch-icon.png" },
};
export const viewport: Viewport = { themeColor: "#430a1a" };

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return children;
}

"use client";
/**
 * First-time welcome on the admin home: points to the "How to use" guide. Shown until dismissed
 * on this device (remembered in localStorage; if storage is blocked it simply shows again).
 */
import { useEffect, useState } from "react";
import Link from "next/link";

const KEY = "dh_admin_welcomed";

export function AdminWelcome({ name, owner }: { name: string; owner: boolean }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let seen = false;
    try { seen = localStorage.getItem(KEY) === "1"; } catch { /* storage blocked */ }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reads device storage once after mount
    if (!seen) setShow(true);
  }, []);
  if (!show) return null;
  const close = () => { try { localStorage.setItem(KEY, "1"); } catch { /* ignore */ } setShow(false); };
  return (
    <section className="panel admin-welcome" aria-labelledby="welcome-h">
      <h2 id="welcome-h">Welcome, {name.split(" ")[0]}</h2>
      <p>
        {owner
          ? "This is where you run the shop: photos, prices, services and orders. Start with the short guide; it also shows how to put this on your phone's home screen."
          : "This is where you prepare orders and add product photos. The short guide shows each task."}
      </p>
      <div className="admin-welcome__actions">
        <Link className="btn btn-primary" href="/admin/guide" onClick={close}>Open the guide</Link>
        <button type="button" className="btn btn-outline" onClick={close}>Got it</button>
      </div>
    </section>
  );
}

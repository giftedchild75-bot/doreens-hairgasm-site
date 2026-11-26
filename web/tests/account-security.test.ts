import { describe, it, expect, beforeEach } from "vitest";
import { eq } from "drizzle-orm";
import "./helpers";
import { createTestDb, type Db } from "@/db/client";
import { customers, customerTokens, emailMessages, sessions } from "@/db/schema";
import { authenticateCustomer, registerCustomer } from "@/server/customers";
import { customerForGoogle } from "@/server/google";
import { createSession } from "@/server/sessions";

let db: Db;
beforeEach(async () => {
  db = await createTestDb();
});

const guest = (email: string) =>
  db.insert(customers).values({ email, name: "Real Customer", phone: "+234 800 111 2222" }).returning().then((r) => r[0]);

describe("account takeover protection (audit F1)", () => {
  it("registering a guest's email does not sign in, set a password or touch their details", async () => {
    const g = await guest("victim@example.com");
    const r = await registerCustomer(db, { name: "Attacker", email: "victim@example.com", password: "attacker-password-1" });
    expect(r.ok).toBe(true);
    expect(r.ok && r.signIn).toBe(false);
    const [after] = await db.select().from(customers).where(eq(customers.id, g.id));
    expect(after.passwordHash).toBeNull();
    expect(after.name).toBe("Real Customer");
    expect(after.phone).toBe("+234 800 111 2222");
    expect(await authenticateCustomer(db, "victim@example.com", "attacker-password-1")).toBeNull();
  });

  it("emails the inbox owner a one-time link to set a password instead", async () => {
    await guest("victim@example.com");
    await registerCustomer(db, { name: "Someone", email: "victim@example.com", password: "attacker-password-1" });
    const tokens = await db.select().from(customerTokens);
    expect(tokens.map((t) => t.purpose)).toEqual(["password_reset"]);
    const mails = await db.select().from(emailMessages);
    expect(mails.map((m) => m.toEmail)).toEqual(["victim@example.com"]);
  });

  it("refuses an email that signs in with Google", async () => {
    await customerForGoogle(db, { sub: "g-1", email: "g@example.com", name: "G" });
    const r = await registerCustomer(db, { name: "Xavier", email: "g@example.com", password: "attacker-password-1" });
    expect(r.ok).toBe(false);
  });

  it("a brand-new email still registers and signs in", async () => {
    const r = await registerCustomer(db, { name: "New", email: "new@example.com", password: "a-good-password-1" });
    expect(r.ok && r.signIn).toBe(true);
  });

  it("when Google proves the inbox, an unconfirmed password is removed and its sessions are ended", async () => {
    // a stranger registers an address before its owner ever uses the site
    const r = await registerCustomer(db, { name: "Stranger", email: "owner@gmail.com", password: "stranger-password-1" });
    if (!r.ok || !r.signIn) throw new Error("expected a signed-in registration");
    await createSession(db, { customerId: r.customer.id });
    const linked = await customerForGoogle(db, { sub: "g-owner", email: "owner@gmail.com", name: "Owner" });
    expect(linked.id).toBe(r.customer.id);
    expect(linked.passwordHash).toBeNull();
    expect(await db.select().from(sessions).where(eq(sessions.customerId, r.customer.id))).toHaveLength(0);
    expect(await authenticateCustomer(db, "owner@gmail.com", "stranger-password-1")).toBeNull();
  });

  it("a confirmed password survives linking Google", async () => {
    const r = await registerCustomer(db, { name: "Chi", email: "chi@gmail.com", password: "chi-password-123" });
    if (!r.ok || !r.signIn) throw new Error("expected a signed-in registration");
    await db.update(customers).set({ emailVerifiedAt: new Date() }).where(eq(customers.id, r.customer.id));
    const linked = await customerForGoogle(db, { sub: "g-chi", email: "chi@gmail.com", name: "Chi" });
    expect(linked.passwordHash).not.toBeNull();
  });
});

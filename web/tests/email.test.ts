import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { eq } from "drizzle-orm";
import "./helpers";
import { createTestDb, type Db } from "@/db/client";
import { emailMessages } from "@/db/schema";
import { deliverQueuedEmails, emailEnabled, queueEmail, setEmailSenderForTesting } from "@/server/email";

afterEach(() => {
  setEmailSenderForTesting(null);
  delete process.env.RESEND_API_KEY;
  delete process.env.EMAIL_FROM;
});

describe("email gate (audit F2)", () => {
  it("is off until both the Resend key and the sender address are set", () => {
    expect(emailEnabled()).toBe(false);
    process.env.RESEND_API_KEY = "re_test";
    expect(emailEnabled()).toBe(false);
    process.env.EMAIL_FROM = "Doreen's Hairgasm <orders@example.com>";
    expect(emailEnabled()).toBe(true);
  });

  it("is on when a sender is wired in", () => {
    setEmailSenderForTesting(async () => ({ id: "m1" }));
    expect(emailEnabled()).toBe(true);
  });
});

describe("email outbox (audit F3, F8)", () => {
  let db: Db;
  let sent: { to: string; subject: string }[];
  const ok = async (m: { to: string; subject: string }) => {
    sent.push({ to: m.to, subject: m.subject });
    return { id: `msg-${sent.length}` };
  };
  const msg = (over: Partial<Parameters<typeof queueEmail>[1]> = {}) => ({
    to: "client@example.com", template: "order_paid", subject: "Order confirmed", html: "<p>hi</p>", text: "hi", orderId: null, ...over,
  });

  beforeEach(async () => {
    db = await createTestDb();
    sent = [];
  });

  it("keeps the message body so it can be sent again", async () => {
    setEmailSenderForTesting(ok);
    const id = await queueEmail(db, msg());
    const [row] = await db.select().from(emailMessages).where(eq(emailMessages.id, id!));
    expect(row.html).toBe("<p>hi</p>");
    expect(row.textBody).toBe("hi");
    expect(row.status).toBe("sent");
    expect(row.attempts).toBe(1);
  });

  it("never sends from inside a transaction, and a rolled-back transaction sends nothing", async () => {
    setEmailSenderForTesting(ok);
    await db
      .transaction(async (t) => {
        await queueEmail(t, msg({ subject: "inside" }));
        expect(sent).toHaveLength(0);
        t.rollback();
      })
      .catch(() => {});
    await deliverQueuedEmails(db);
    expect(sent).toHaveLength(0);
    expect(await db.select().from(emailMessages)).toHaveLength(0);
  });

  it("sends a transaction's email once the transaction has committed, and only once", async () => {
    setEmailSenderForTesting(ok);
    await db.transaction(async (t) => {
      await queueEmail(t, msg({ subject: "after commit" }));
    });
    expect(sent).toHaveLength(0);
    await deliverQueuedEmails(db);
    expect(sent.map((s) => s.subject)).toEqual(["after commit"]);
    await deliverQueuedEmails(db);
    expect(sent).toHaveLength(1);
  });

  it("retries a failed send on the next sweep", async () => {
    let fail = true;
    setEmailSenderForTesting(async (m) => {
      if (fail) throw new Error("Resend 503");
      return ok(m);
    });
    const id = await queueEmail(db, msg());
    expect((await db.select().from(emailMessages).where(eq(emailMessages.id, id!)))[0].status).toBe("failed");
    fail = false;
    await deliverQueuedEmails(db);
    const [row] = await db.select().from(emailMessages).where(eq(emailMessages.id, id!));
    expect(row.status).toBe("sent");
    expect(row.attempts).toBe(2);
  });

  it("gives up after five attempts", async () => {
    setEmailSenderForTesting(async () => {
      throw new Error("down");
    });
    const id = await queueEmail(db, msg());
    for (let i = 0; i < 8; i++) await deliverQueuedEmails(db);
    const [row] = await db.select().from(emailMessages).where(eq(emailMessages.id, id!));
    expect(row.attempts).toBe(5);
    expect(row.status).toBe("failed");
  });

  it("sends recent order emails once email is set up, but not stale one-hour links", async () => {
    const order = await queueEmail(db, msg({ template: "order_paid", orderId: "00000000-0000-4000-8000-0000000000aa" }));
    const reset = await queueEmail(db, msg({ template: "password_reset", subject: "Reset" }));
    await db.update(emailMessages).set({ createdAt: new Date(Date.now() - 2 * 3600_000) }).where(eq(emailMessages.id, reset!));
    expect((await db.select().from(emailMessages)).every((r) => r.status === "not_configured")).toBe(true);
    setEmailSenderForTesting(ok);
    await deliverQueuedEmails(db);
    expect(sent.map((s) => s.subject)).toEqual(["Order confirmed"]);
    expect((await db.select().from(emailMessages).where(eq(emailMessages.id, order!)))[0].status).toBe("sent");
  });
});

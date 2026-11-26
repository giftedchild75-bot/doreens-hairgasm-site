/**
 * Transactional email via an outbox table.
 *
 * Every notification the system decides to send is recorded first (with a
 * dedupe key, so webhook retries can't send twice), then delivered through
 * Resend. When no provider is configured the row is marked `not_configured` —
 * it is never reported as sent.
 */
import { and, eq, gt, inArray, lt, sql } from "drizzle-orm";
import { emailMessages } from "@/db/schema";
import { env, brand } from "@/lib/env";
import type { Executor } from "./pricing";

export interface EmailInput {
  to: string;
  template: string;
  subject: string;
  html: string;
  text: string;
  orderId?: string | null;
  dedupeKey?: string | null;
}

export type EmailSender = (msg: { to: string; subject: string; html: string; text: string }) => Promise<{ id: string }>;

let senderOverride: EmailSender | null = null;
/** Test hook. */
export function setEmailSenderForTesting(s: EmailSender | null) {
  senderOverride = s;
}

async function resendSend(msg: { to: string; subject: string; html: string; text: string }) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.resendKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: env.emailFrom, to: [msg.to], subject: msg.subject, html: msg.html, text: msg.text }),
    signal: AbortSignal.timeout(10_000), // a slow provider must not hang a page or a job
  });
  const body = (await res.json().catch(() => ({}))) as { id?: string; message?: string };
  if (!res.ok || !body.id) throw new Error(`Resend ${res.status}: ${body.message ?? "unknown error"}`);
  return { id: body.id };
}

function activeSender(): EmailSender | null {
  if (senderOverride) return senderOverride;
  if (env.resendKey && env.emailFrom) return resendSend;
  return null;
}

/** Whether emails can actually be delivered right now (screens must not promise an email otherwise). */
export function emailEnabled() {
  return activeSender() !== null;
}

const MAX_ATTEMPTS = 5;
/** Links in these emails expire after an hour, so an old unsent one is not worth sending. */
const SHORT_LIVED = ["password_reset", "verify_email", "order_lookup"];
const SHORT_LIVED_MS = 3600_000;
const RETRY_WINDOW_MS = 72 * 3600_000;

/** A Drizzle transaction (as opposed to the database itself) has rollback(). */
function inTransaction(db: Executor) {
  return typeof (db as { rollback?: unknown }).rollback === "function";
}

/**
 * Records the email (body included) and, outside a transaction, sends it straight away.
 * Inside a transaction it only records it: the caller delivers after commit with
 * deliverQueuedEmails(), so a rolled-back change never produces an email.
 * Returns the outbox row id, or null if this dedupe key was already used.
 */
export async function queueEmail(db: Executor, input: EmailInput): Promise<string | null> {
  const [row] = await db
    .insert(emailMessages)
    .values({
      toEmail: input.to,
      template: input.template,
      subject: input.subject,
      orderId: input.orderId ?? null,
      dedupeKey: input.dedupeKey ?? null,
      html: input.html,
      textBody: input.text,
    })
    .onConflictDoNothing({ target: emailMessages.dedupeKey })
    .returning({ id: emailMessages.id });
  if (!row) return null;
  if (!inTransaction(db)) await deliverOne(db, row.id);
  return row.id;
}

/** Claims one row (compare-and-set on attempts, so two sweeps can't both send it) and tries to send it. */
async function deliverOne(db: Executor, id: string) {
  const sender = activeSender();
  if (!sender) {
    await db
      .update(emailMessages)
      .set({ status: "not_configured" })
      .where(and(eq(emailMessages.id, id), inArray(emailMessages.status, ["queued", "not_configured"])));
    return;
  }
  const [m] = await db.select().from(emailMessages).where(eq(emailMessages.id, id)).limit(1);
  if (!m || m.status === "sent" || m.attempts >= MAX_ATTEMPTS) return;
  const [claimed] = await db
    .update(emailMessages)
    .set({ attempts: m.attempts + 1, lastAttemptAt: new Date() })
    .where(and(eq(emailMessages.id, id), eq(emailMessages.attempts, m.attempts)))
    .returning({ id: emailMessages.id });
  if (!claimed) return; // another delivery got there first
  try {
    const { id: providerId } = await sender({ to: m.toEmail, subject: m.subject, html: m.html ?? "", text: m.textBody ?? "" });
    await db.update(emailMessages).set({ status: "sent", providerMessageId: providerId, error: null }).where(eq(emailMessages.id, id));
  } catch (err) {
    await db
      .update(emailMessages)
      .set({ status: "failed", error: String((err as Error).message ?? err).slice(0, 500) })
      .where(eq(emailMessages.id, id));
  }
}

/**
 * Sends everything still waiting: emails recorded inside a transaction, failed sends
 * (up to 5 attempts) and emails held while no provider was set up. Recent order emails
 * (last 72 h) are retried; one-hour links are only sent while still valid.
 * Called after transactions that queue emails, and by the scheduled housekeeping.
 */
export async function deliverQueuedEmails(db: Executor, now = new Date()) {
  const rows = await db
    .select({ id: emailMessages.id, template: emailMessages.template, createdAt: emailMessages.createdAt })
    .from(emailMessages)
    .where(
      and(
        inArray(emailMessages.status, ["queued", "failed", "not_configured"]),
        lt(emailMessages.attempts, MAX_ATTEMPTS),
        gt(emailMessages.createdAt, new Date(now.getTime() - RETRY_WINDOW_MS)),
        sql`${emailMessages.html} IS NOT NULL`,
      ),
    )
    .limit(50);
  let delivered = 0;
  for (const r of rows) {
    if (SHORT_LIVED.includes(r.template) && now.getTime() - r.createdAt.getTime() > SHORT_LIVED_MS) continue;
    await deliverOne(db, r.id);
    delivered++;
  }
  return delivered;
}

// ---------------------------------------------------------------- templates

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function renderEmail(heading: string, paragraphs: string[], cta?: { label: string; url: string }) {
  const html = `<!doctype html><html><body style="margin:0;background:#F6E9EB;font-family:Helvetica,Arial,sans-serif;color:#1C1211">
<div style="max-width:560px;margin:0 auto;padding:32px 24px">
<p style="font-family:Georgia,serif;font-size:22px;color:#6D1029;margin:0 0 24px">${esc(brand.name)}</p>
<div style="background:#fff;border-radius:12px;padding:28px">
<h1 style="font-family:Georgia,serif;font-weight:500;font-size:22px;margin:0 0 16px">${esc(heading)}</h1>
${paragraphs.map((p) => `<p style="font-size:15px;line-height:1.6;color:#4a3f3a">${esc(p)}</p>`).join("\n")}
${cta ? `<p style="margin-top:24px"><a href="${esc(cta.url)}" style="background:#6D1029;color:#fff;padding:12px 22px;border-radius:999px;text-decoration:none;font-size:14px">${esc(cta.label)}</a></p>` : ""}
</div>
<p style="font-size:12px;color:#786C65;margin-top:20px">${esc(brand.name)} · ${esc(brand.location)}</p>
</div></body></html>`;
  const text = [heading, "", ...paragraphs, ...(cta ? ["", `${cta.label}: ${cta.url}`] : [])].join("\n");
  return { html, text };
}

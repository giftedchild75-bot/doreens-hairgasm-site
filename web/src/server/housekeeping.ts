/**
 * Scheduled repairs: expire unpaid orders (releasing their stock), retry unsent emails and
 * prune old rate-limit windows and sessions. Vercel Cron runs this once a day; shoppers'
 * bag quotes also trigger it at most every 15 minutes, so stock held by an abandoned
 * checkout comes back within the reservation window instead of up to a day later (audit F6).
 */
import type { Db } from "@/db/client";
import { expireStaleOrders } from "./orders";
import { reconcileOrder } from "./payments";
import { deliverQueuedEmails } from "./email";
import { pruneRateLimits, rateLimit } from "./ratelimit";
import { pruneSessions } from "./sessions";

export async function runHousekeeping(db: Db, now = new Date()) {
  const result = await expireStaleOrders(db, (id) => reconcileOrder(db, id), now);
  const emailsRetried = await deliverQueuedEmails(db, now); // failed or held emails (audit F3)
  await pruneRateLimits(db, now);
  await pruneSessions(db);
  return { ...result, emailsRetried };
}

const EVERY_SECONDS = 15 * 60;

/** Runs the housekeeping unless it already ran in this 15-minute window (across all instances). */
export async function runHousekeepingIfDue(db: Db, now = new Date()) {
  if (!(await rateLimit(db, "housekeeping", 1, EVERY_SECONDS, now))) return null;
  return runHousekeeping(db, now);
}

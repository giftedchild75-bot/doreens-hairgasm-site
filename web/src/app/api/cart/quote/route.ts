import { after } from "next/server";
import { getDb } from "@/db/client";
import { quoteCart, quoteInputSchema } from "@/server/pricing";
import { clientIpFrom, errorResponse, json, logError } from "@/server/http";
import { rateLimit } from "@/server/ratelimit";
import { runHousekeepingIfDue } from "@/server/housekeeping";

/** Authoritative price/stock/discount/delivery quote for the shopper's bag. */
export async function POST(req: Request) {
  try {
    const db = await getDb();
    // Rate-limited, with a stricter limit on discount-code checks so codes can't be guessed (audit F12).
    if (!(await rateLimit(db, `quote:${clientIpFrom(req)}`, 60, 60))) return json({ error: "Too many requests — try again in a minute." }, 429);
    const input = quoteInputSchema.parse(await req.json());
    if (input.couponCode && !(await rateLimit(db, `coupon:${clientIpFrom(req)}`, 30, 600)))
      return json({ error: "Too many discount code attempts — try again in 10 minutes." }, 429);
    scheduleHousekeeping(db);
    return json(await quoteCart(db, input));
  } catch (err) {
    return errorResponse(err);
  }
}

/** After the response, release stock from abandoned checkouts if that hasn't run lately (audit F6). */
function scheduleHousekeeping(db: Awaited<ReturnType<typeof getDb>>) {
  try {
    after(() => runHousekeepingIfDue(db).catch((err) => logError("housekeeping failed", { err: String(err) })));
  } catch {
    // Outside a request (unit tests): nothing to schedule.
  }
}

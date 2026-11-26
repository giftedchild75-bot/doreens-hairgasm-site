import { getDb } from "@/db/client";
import { runHousekeeping } from "@/server/housekeeping";
import { json } from "@/server/http";

/** Scheduled housekeeping (Vercel Cron sends `Authorization: Bearer $CRON_SECRET`). */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return json({ error: "unauthorized" }, 401);
  const db = await getDb();
  const result = await runHousekeeping(db);
  return json({ ok: true, ...result });
}

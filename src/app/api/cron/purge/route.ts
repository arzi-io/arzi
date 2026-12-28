import { query } from "@/lib/db";
import { deleteFiles } from "@/lib/storage";

/** Daily: removes complaints that were started but never finished, 14 days after the last change. */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return new Response("Not allowed", { status: 401 });
  const stale = await query<{ id: string }>(
    "select id from cases where ready_at is null and updated_at < now() - interval '14 days' limit 200",
  );
  for (const { id } of stale) {
    const files = await query<{ storage_key: string }>("select storage_key from evidence where case_id = $1", [id]);
    await deleteFiles(files.map((f) => f.storage_key));
    await query("delete from cases where id = $1", [id]);
  }
  await query("delete from rate_limits where hour < now() - interval '1 day'");
  return Response.json({ removed: stale.length });
}

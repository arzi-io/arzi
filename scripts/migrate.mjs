// Applies db/*.sql in order, once each, inside a transaction.
import { readdir, readFile } from "node:fs/promises";
import pg from "pg";

if (!process.env.DATABASE_URL && process.argv.includes("--if-configured")) {
  console.log("No DATABASE_URL: building the preview, which saves nothing.");
  process.exit(0);
}
if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
const dir = new URL("../db/", import.meta.url);
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  await client.query("begin");
  await client.query("select pg_advisory_xact_lock(727411)");
  await client.query("create table if not exists migrations (name text primary key, at timestamptz default now())");
  const { rows } = await client.query("select name from migrations");
  const done = new Set(rows.map((r) => r.name));
  for (const name of (await readdir(dir)).filter((f) => f.endsWith(".sql")).sort()) {
    if (done.has(name)) continue;
    await client.query(await readFile(new URL(name, dir), "utf8"));
    await client.query("insert into migrations (name) values ($1)", [name]);
    console.log("applied", name);
  }
  await client.query("commit");
} catch (e) {
  await client.query("rollback");
  throw e;
} finally {
  await client.end();
}

import "server-only";
import pg from "pg";

pg.types.setTypeParser(pg.types.builtins.DATE, (v) => v); // keep dates as YYYY-MM-DD

const g = globalThis as unknown as { arziPool?: pg.Pool };

function pool(): pg.Pool {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
  return (g.arziPool ??= new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 3, idleTimeoutMillis: 10_000 }));
}

export async function query<T extends pg.QueryResultRow>(sql: string, params: unknown[] = []): Promise<T[]> {
  return (await pool().query<T>(sql, params)).rows;
}

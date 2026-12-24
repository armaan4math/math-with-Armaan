import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

/**
 * The database is optional. Every student's progress is saved on their own device first,
 * so the app runs perfectly on free hosting with no database configured. When DATABASE_URL
 * is present, progress is additionally mirrored here so a class can be tracked.
 */
let pool: Pool | null | undefined;

function getPool(): Pool | null {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  if (pool === undefined) {
    const globalForDb = globalThis as typeof globalThis & {
      __armaanPool?: Pool;
    };
    pool =
      globalForDb.__armaanPool ??
      new Pool({
        connectionString: url,
        max: 5,
        connectionTimeoutMillis: 4000,
      });
    if (process.env.NODE_ENV !== "production") globalForDb.__armaanPool = pool;
  }
  return pool;
}

export function getDb(): NodePgDatabase<typeof schema> | null {
  const active = getPool();
  return active ? drizzle(active, { schema }) : null;
}

/** True only when a database is configured and actually answering. */
export async function dbReady(): Promise<boolean> {
  const db = getDb();
  if (!db) return false;
  try {
    await db.execute("select 1");
    return true;
  } catch {
    return false;
  }
}

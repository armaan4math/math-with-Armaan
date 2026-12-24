import { and, desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { attempts, progress } from "@/db/schema";
import { validSid } from "@/lib/sid";

export const dynamic = "force-dynamic";

/**
 * Reads and writes the class-wide copy of progress. With no database configured the GET
 * simply comes back empty and each device keeps its own record — nothing breaks.
 */
export async function GET(req: Request) {
  const sid = new URL(req.url).searchParams.get("sid");
  if (!validSid(sid))
    return Response.json({ error: "bad sid" }, { status: 400 });
  const db = getDb();
  if (!db) return Response.json({ items: [], attempts: [], database: false });
  try {
    const [items, tries] = await Promise.all([
      db
        .select({ key: progress.itemKey })
        .from(progress)
        .where(eq(progress.studentId, sid)),
      db
        .select()
        .from(attempts)
        .where(eq(attempts.studentId, sid))
        .orderBy(desc(attempts.createdAt))
        .limit(100),
    ]);
    return Response.json({
      items: items.map((i) => i.key),
      attempts: tries,
      database: true,
    });
  } catch {
    return Response.json({ items: [], attempts: [], database: false });
  }
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const { sid, key, done } = body ?? {};
  if (
    !validSid(sid) ||
    typeof key !== "string" ||
    !/^[\w:.-]{1,60}$/.test(key) ||
    typeof done !== "boolean"
  ) {
    return Response.json({ error: "bad request" }, { status: 400 });
  }
  const db = getDb();
  if (!db) return Response.json({ ok: true, stored: false });
  try {
    if (done)
      await db
        .insert(progress)
        .values({ studentId: sid, itemKey: key })
        .onConflictDoNothing();
    else
      await db
        .delete(progress)
        .where(and(eq(progress.studentId, sid), eq(progress.itemKey, key)));
    return Response.json({ ok: true, stored: true });
  } catch {
    return Response.json({ ok: true, stored: false });
  }
}

import { getDb } from "@/db";
import { attempts } from "@/db/schema";
import { validSid } from "@/lib/sid";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const { sid, kind, chapter, score, total } = body ?? {};
  const okInt = (n: unknown) =>
    Number.isInteger(n) && (n as number) >= 0 && (n as number) <= 500;
  if (
    !validSid(sid) ||
    !["quiz", "mock"].includes(kind) ||
    !["7", "8", "5", "all"].includes(chapter) ||
    !okInt(score) ||
    !okInt(total) ||
    score > total ||
    total === 0
  ) {
    return Response.json({ error: "bad request" }, { status: 400 });
  }
  const db = getDb();
  if (!db) return Response.json({ ok: true, stored: false });
  try {
    const [row] = await db
      .insert(attempts)
      .values({ studentId: sid, kind, chapter, score, total })
      .returning();
    return Response.json({ attempt: row, stored: true });
  } catch {
    return Response.json({ ok: true, stored: false });
  }
}

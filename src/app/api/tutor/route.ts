import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { tutorMessages } from "@/db/schema";
import { validSid } from "@/lib/sid";
import { tutorReply } from "@/lib/tutor";
import type { ChatMessage } from "@/lib/types";

export const dynamic = "force-dynamic";

/**
 * Sir's answers are computed by rules inside the app, so this route works with or
 * without a database. The database only remembers the chat for the next visit.
 */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const { sid, message, quizId } = body ?? {};
  if (
    !validSid(sid) ||
    typeof message !== "string" ||
    !message.trim() ||
    message.length > 400
  ) {
    return Response.json(
      { error: "Message 1–400 characters ka hona chahiye." },
      { status: 400 },
    );
  }
  const reply = tutorReply(
    message,
    typeof quizId === "string" ? quizId : undefined,
  );
  const db = getDb();
  if (db) {
    try {
      await db.insert(tutorMessages).values([
        {
          studentId: sid,
          role: "user",
          payload: { role: "user", text: message.trim() },
        },
        { studentId: sid, role: "sir", payload: { role: "sir", reply } },
      ]);
    } catch {
      /* chat still gets delivered even if storing fails */
    }
  }
  return Response.json({ reply, stored: !!db });
}

export async function GET(req: Request) {
  const sid = new URL(req.url).searchParams.get("sid");
  if (!validSid(sid))
    return Response.json({ error: "bad sid" }, { status: 400 });
  const db = getDb();
  if (!db) return Response.json({ messages: [], database: false });
  try {
    const rows = await db
      .select()
      .from(tutorMessages)
      .where(eq(tutorMessages.studentId, sid))
      .orderBy(desc(tutorMessages.id))
      .limit(60);
    return Response.json({
      messages: rows.reverse().map((r) => r.payload as ChatMessage),
      database: true,
    });
  } catch {
    return Response.json({ messages: [], database: false });
  }
}

export async function DELETE(req: Request) {
  const sid = new URL(req.url).searchParams.get("sid");
  if (!validSid(sid))
    return Response.json({ error: "bad sid" }, { status: 400 });
  const db = getDb();
  if (db)
    await db
      .delete(tutorMessages)
      .where(eq(tutorMessages.studentId, sid))
      .catch(() => undefined);
  return Response.json({ ok: true });
}

import { dbReady, getDb } from "@/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const up = await dbReady();
  return Response.json({ ok: true, database: up });
}

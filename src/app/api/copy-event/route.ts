import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  getUserBySessionToken,
  mutateDb,
  SESSION_COOKIE_NAME,
} from "@/lib/db";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const itemId = String(body.itemId ?? "").trim();
  if (!itemId) {
    return NextResponse.json({ error: "itemId required" }, { status: 400 });
  }
  const cookieStore = await cookies();
  const user = await getUserBySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);

  await mutateDb((db) => {
    db.copyEvents.push({
      itemId,
      userId: user?.id,
      copiedAt: new Date().toISOString(),
    });
    if (db.copyEvents.length > 5000) {
      db.copyEvents = db.copyEvents.slice(-5000);
    }
  });

  return NextResponse.json({ ok: true });
}

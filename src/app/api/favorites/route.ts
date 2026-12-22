import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  getUserBySessionToken,
  mutateDb,
  readDb,
  SESSION_COOKIE_NAME,
} from "@/lib/db";

export async function GET() {
  const cookieStore = await cookies();
  const user = await getUserBySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const db = await readDb();
  return NextResponse.json({ favorites: db.favorites[user.id] ?? [] });
}

export async function POST(req: Request) {
  const cookieStore = await cookies();
  const user = await getUserBySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json().catch(() => ({}));
  const itemId = String(body.itemId ?? "").trim();
  if (!itemId) {
    return NextResponse.json({ error: "itemId is required" }, { status: 400 });
  }

  const favorites = await mutateDb((db) => {
    const current = db.favorites[user.id] ?? [];
    const next = current.includes(itemId)
      ? current.filter((id) => id !== itemId)
      : [...current, itemId];
    db.favorites[user.id] = next;
    return next;
  });

  return NextResponse.json({ favorites });
}

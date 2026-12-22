import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  getUserBySessionToken,
  readDb,
  SESSION_COOKIE_NAME,
} from "@/lib/db";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const user = await getUserBySessionToken(token);

  if (!user) {
    return NextResponse.json({ user: null, favorites: null });
  }

  const db = await readDb();
  return NextResponse.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      provider: user.provider,
    },
    favorites: db.favorites[user.id] ?? [],
  });
}

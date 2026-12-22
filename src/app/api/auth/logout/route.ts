import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { mutateDb, SESSION_COOKIE_NAME } from "@/lib/db";

export async function POST() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (token) {
    await mutateDb((db) => {
      db.sessions = db.sessions.filter((s) => s.token !== token);
    });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    path: "/",
    maxAge: 0,
  });
  return res;
}

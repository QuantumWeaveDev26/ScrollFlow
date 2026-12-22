import { NextResponse } from "next/server";
import crypto from "crypto";
import {
  mutateDb,
  hashPassword,
  generateToken,
  SESSION_COOKIE_NAME,
} from "@/lib/db";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const email = String(body.email || "builder@scrollflow.app").trim().toLowerCase();
    const name = String(body.name || "ScrollFlow Builder").trim();

    const result = await mutateDb((db) => {
      let user = db.users.find((u) => u.email === email);
      const now = new Date();
      if (!user) {
        user = {
          id: crypto.randomUUID(),
          name,
          email,
          passwordHash: hashPassword(crypto.randomBytes(24).toString("hex")),
          provider: "google",
          createdAt: now.toISOString(),
        };
        db.users.push(user);
      }

      const token = generateToken();
      db.sessions.push({
        token,
        userId: user.id,
        createdAt: now.toISOString(),
        expiresAt: new Date(now.getTime() + 1000 * 60 * 60 * 24 * 30).toISOString(),
      });
      return { user, token };
    });

    const res = NextResponse.json({
      user: {
        id: result.user.id,
        name: result.user.name,
        email: result.user.email,
        provider: result.user.provider,
      },
    });
    res.cookies.set(SESSION_COOKIE_NAME, result.token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Could not complete Google sign-in." }, { status: 500 });
  }
}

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
    const body = await req.json();
    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");

    if (!name || !email || !email.includes("@") || password.length < 6) {
      return NextResponse.json(
        { error: "Provide a name, valid email, and password (6+ characters)." },
        { status: 400 }
      );
    }

    const result = await mutateDb((db) => {
      const existing = db.users.find((u) => u.email === email);
      if (existing) {
        return { error: "An account with this email already exists." };
      }

      const userId = crypto.randomUUID();
      const now = new Date();
      const user = {
        id: userId,
        name,
        email,
        passwordHash: hashPassword(password),
        provider: "email" as const,
        createdAt: now.toISOString(),
      };
      db.users.push(user);

      const token = generateToken();
      db.sessions.push({
        token,
        userId,
        createdAt: now.toISOString(),
        expiresAt: new Date(now.getTime() + 1000 * 60 * 60 * 24 * 30).toISOString(),
      });

      return { user, token };
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: 409 });
    }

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
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}

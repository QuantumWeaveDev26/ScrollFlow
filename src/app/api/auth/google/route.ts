import { NextRequest, NextResponse } from "next/server";
import { mutateDb, generateToken, SESSION_COOKIE_NAME } from "@/lib/db";
import { verifyIdentity } from "@/lib/googleIdentity";
import { takeSlot } from "@/lib/studioAccess";
const cookie = "sf_google_challenge";
const options = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};
export function GET() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const headers = { "Cache-Control": "no-store" };
  if (!clientId) return NextResponse.json({ configured: false }, { headers });
  const nonce = generateToken();
  const res = NextResponse.json(
    { configured: true, clientId, nonce },
    { headers },
  );
  res.cookies.set(cookie, nonce, { ...options, maxAge: 600 });
  return res;
}
export async function POST(req: NextRequest) {
  const fail = (status: number, error: string) =>
    NextResponse.json({ error }, { status });
  const id = process.env.GOOGLE_CLIENT_ID;
  if (!id) return fail(503, "Google login is not configured.");
  if (
    req.headers.get("origin") !==
      (process.env.STUDIO_ORIGIN || req.nextUrl.origin) ||
    req.headers.get("content-type") !== "application/json"
  )
    return fail(403, "Invalid origin");
  const challenge = req.cookies.get(cookie)?.value;
  if (!challenge || !takeSlot("google", 60))
    return fail(401, "Refresh this page and try again.");
  try {
    const { credential } = await req.json();
    if (typeof credential !== "string" || credential.length > 10000)
      return fail(400, "Missing Google credential");
    const profile = await verifyIdentity(credential, id, challenge);
    const token = generateToken();
    const accepted = await mutateDb((db) => {
      let user = db.users.find(
        (u) => u.provider === "google" && u.googleSubject === profile.subject,
      );
      if (!user) {
        if (db.users.some((u) => u.email === profile.email)) return false;
        user = {
          id: crypto.randomUUID(),
          email: profile.email,
          name: profile.name,
          passwordHash: "",
          provider: "google",
          googleSubject: profile.subject,
          createdAt: new Date().toISOString(),
        };
        db.users.push(user);
      }
      db.sessions.push({
        token,
        userId: user.id,
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 2592000000).toISOString(),
      });
      return true;
    });
    if (!accepted)
      return fail(409, "Use the original sign-in method for this account.");
    const response = NextResponse.json({ ok: true });
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      ...options,
      maxAge: 2592000,
    });
    response.cookies.set(cookie, "", { ...options, maxAge: 0 });
    return response;
  } catch {
    return fail(
      401,
      "Could not verify this Google account. Refresh and try again.",
    );
  }
}

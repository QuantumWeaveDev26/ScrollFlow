import { NextResponse } from "next/server";
import { mutateDb } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body.email ?? "").trim().toLowerCase();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const added = await mutateDb((db) => {
      if (db.newsletter.some((entry) => entry.email === email)) {
        return false;
      }
      db.newsletter.push({
        email,
        subscribedAt: new Date().toISOString(),
      });
      return true;
    });

    return NextResponse.json({
      ok: true,
      message: added
        ? "Subscribed! Fresh drops hit your inbox every Friday."
        : "You're already subscribed — see you Friday.",
    });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}

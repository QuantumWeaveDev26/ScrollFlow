import { NextResponse } from "next/server";
import crypto from "crypto";
import { mutateDb } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const projectType = String(body.projectType ?? "").trim();
    const goal = String(body.goal ?? "").trim();

    if (!name || !email || !email.includes("@") || !projectType || !goal) {
      return NextResponse.json(
        { error: "Please fill in your name, email, project type, and goal." },
        { status: 400 }
      );
    }

    const record = await mutateDb((db) => {
      const entry = {
        id: crypto.randomUUID(),
        name,
        email,
        projectType,
        goal,
        pages: String(body.pages ?? "").trim(),
        references: String(body.references ?? "").trim(),
        timeline: String(body.timeline ?? "").trim(),
        notes: String(body.notes ?? "").trim(),
        createdAt: new Date().toISOString(),
      };
      db.studioRequests.push(entry);
      return entry;
    });

    return NextResponse.json({
      ok: true,
      id: record.id,
      message: "Request saved. Send the draft in your email app to deliver it to BrandMint.",
    });
  } catch {
    return NextResponse.json({ error: "Could not process request." }, { status: 400 });
  }
}

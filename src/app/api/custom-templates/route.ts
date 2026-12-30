import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import crypto from "crypto";
import {
  getUserBySessionToken,
  mutateDb,
  readDb,
  SESSION_COOKIE_NAME,
} from "@/lib/db";

async function getSessionUser() {
  const cookieStore = await cookies();
  return getUserBySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
}

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Unauthorized", edits: [] },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug");
  const id = searchParams.get("id");
  const db = await readDb();
  const mine = db.customEdits.filter((e) => e.userId === user.id);

  if (id) {
    const found = mine.find((e) => e.id === id) ?? null;
    if (!found) {
      return NextResponse.json({ error: "Not found", edit: null }, { status: 404 });
    }
    return NextResponse.json({ edit: found });
  }

  const edits = slug
    ? mine.filter((e) => e.templateSlug === slug)
    : mine;
  return NextResponse.json({ edits });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Sign in to save projects to your account." },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const templateSlug = String(body.templateSlug ?? "").trim();
    if (!templateSlug) {
      return NextResponse.json({ error: "templateSlug required" }, { status: 400 });
    }

    const saved = await mutateDb((db) => {
      const record = {
        id: crypto.randomUUID(),
        userId: user.id,
        templateSlug,
        brandTitle: String(body.brandTitle ?? "").trim(),
        eyebrow: String(body.eyebrow ?? "").trim(),
        headline: String(body.headline ?? "").trim(),
        subtitle: String(body.subtitle ?? "").trim(),
        primaryCta: String(body.primaryCta ?? "").trim(),
        secondaryCta: String(body.secondaryCta ?? "").trim(),
        bgColor: String(body.bgColor ?? "#07080a").trim(),
        accentColor: String(body.accentColor ?? "#8bf3e6").trim(),
        accentSecondary: String(body.accentSecondary ?? "#46b7ff").trim(),
        customNotes: String(body.customNotes ?? "").trim(),
        templateLocks:Array.isArray(body.templateLocks)?body.templateLocks.filter((k:unknown)=>typeof k==="string").slice(0,16):[],
        templateCopy: body.templateCopy && JSON.stringify(body.templateCopy).length<=24000 ? body.templateCopy : undefined,
        builderState: body.builderState ?? undefined,
        updatedAt: new Date().toISOString(),
      };
      db.customEdits.unshift(record);
      if (db.customEdits.length > 500) db.customEdits = db.customEdits.slice(0, 500);
      return record;
    });

    return NextResponse.json({ ok: true, edit: saved });
  } catch {
    return NextResponse.json({ error: "Could not save custom template." }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id")?.trim();
  if (!id) {
    return NextResponse.json({ error: "id query param required" }, { status: 400 });
  }
  const removed = await mutateDb((db) => {
    const before = db.customEdits.length;
    db.customEdits = db.customEdits.filter(
      (e) => !(e.id === id && e.userId === user.id)
    );
    return db.customEdits.length < before;
  });
  return NextResponse.json({ ok: true, removed });
}

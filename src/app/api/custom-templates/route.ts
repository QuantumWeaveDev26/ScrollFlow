import { NextResponse } from "next/server";
import crypto from "crypto";
import { mutateDb, readDb } from "@/lib/db";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug");
  const db = await readDb();
  const edits = slug
    ? db.customEdits.filter((e) => e.templateSlug === slug)
    : db.customEdits;
  return NextResponse.json({ edits });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const templateSlug = String(body.templateSlug ?? "").trim();
    if (!templateSlug) {
      return NextResponse.json({ error: "templateSlug required" }, { status: 400 });
    }

    const saved = await mutateDb((db) => {
      const record = {
        id: crypto.randomUUID(),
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
        updatedAt: new Date().toISOString(),
      };
      db.customEdits.unshift(record);
      if (db.customEdits.length > 200) db.customEdits = db.customEdits.slice(0, 200);
      return record;
    });

    return NextResponse.json({ ok: true, edit: saved });
  } catch {
    return NextResponse.json({ error: "Could not save custom template." }, { status: 400 });
  }
}

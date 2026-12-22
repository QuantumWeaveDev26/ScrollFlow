import { NextResponse } from "next/server";
import { LIBRARY_COUNTS } from "@/data/catalog";
import { readDb } from "@/lib/db";

export async function GET() {
  try {
    const db = await readDb();
    return NextResponse.json({
      status: "ok",
      service: "scrolltide",
      catalog: LIBRARY_COUNTS,
      storage: {
        ready: true,
        users: db.users.length,
        newsletterSubscribers: db.newsletter.length,
        studioRequests: db.studioRequests.length,
        savedCustomEdits: db.customEdits.length,
      },
      timestamp: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      { status: "degraded", error: "Storage check failed" },
      { status: 500 }
    );
  }
}

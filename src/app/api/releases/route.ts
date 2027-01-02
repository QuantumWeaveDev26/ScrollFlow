import { owner, registry } from "@/lib/releases";
import { studioAllowed } from "@/lib/studioAccess";
import { access } from "node:fs/promises";
import path from "node:path";
const fail = (status: number) =>
  Response.json({ error: "Release unavailable" }, { status });
export async function GET(req: Request) {
  if (!studioAllowed(req)) return fail(403);
  const user = await owner();
  if (!user) return fail(401);
  const site = new URL(req.url).searchParams.get("site");
  return registry((db) => {
    const sites = db
      .prepare(
        "SELECT site,current FROM releases WHERE owner=? ORDER BY rowid DESC",
      )
      .all(user);
    if (site && !sites.some((s) => s.site === site)) return fail(404);
    const builds = db
      .prepare(
        "SELECT id,name,created FROM builds WHERE owner=? ORDER BY created DESC LIMIT 30",
      )
      .all(user);
    const versions = site
      ? db
          .prepare(
            "SELECT b.id,b.name,b.created FROM versions v JOIN builds b ON b.id=v.build WHERE v.site=? AND b.owner=? ORDER BY released DESC",
          )
          .all(site, user)
      : [];
    const inbox = site
      ? db
          .prepare(
            "SELECT * FROM inbox WHERE site=? ORDER BY created DESC LIMIT 100",
          )
          .all(site)
      : [];
    return Response.json(
      {
        sites,
        builds,
        versions,
        inbox,
        activity: site
          ? db
              .prepare(
                "SELECT COALESCE(sum(views),0) AS views,(SELECT count(*) FROM inbox WHERE site=? AND created>=unixepoch(date('now','-29 days'))*1000) AS leads FROM visits WHERE site=? AND day>=date('now','-29 days')",
              )
              .get(site, site)
          : null,
      },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  });
}
export async function POST(req: Request) {
  if (
    !studioAllowed(req) ||
    req.headers.get("content-type") !== "application/json"
  )
    return fail(403);
  const user = await owner();
  if (!user) return fail(401);
  const body = await req.json().catch(() => null);
  if (!body || !["publish", "pause"].includes(body.action)) return fail(400);
  const { action, build, site } = body;
  if (
    site !== undefined &&
    (typeof site !== "string" || !/^live-[a-f0-9-]{36}$/.test(site))
  )
    return fail(400);
  if (action === "publish") {
    if (
      typeof build !== "string" ||
      !registry((db) =>
        db
          .prepare("SELECT 1 FROM builds WHERE owner=? AND id=?")
          .get(user, build),
      )
    )
      return fail(404);
    try {
      await access(
        path.join(process.cwd(), "data", "sites", build, "report.json"),
      );
    } catch {
      return fail(410);
    }
  } else if (!site) return fail(400);
  return registry((db) => {
    db.exec("BEGIN IMMEDIATE");
    const id = site ?? "live-" + crypto.randomUUID();
    if (
      site &&
      !db
        .prepare("SELECT 1 FROM releases WHERE site=? AND owner=?")
        .get(id, user)
    ) {
      db.exec("ROLLBACK");
      return fail(404);
    }
    if (!site)
      db.prepare("INSERT INTO releases VALUES(?,?,NULL)").run(id, user);
    if (action === "publish")
      db.prepare("INSERT OR REPLACE INTO versions VALUES(?,?,?)").run(
        id,
        build,
        Date.now(),
      );
    db.prepare("UPDATE releases SET current=? WHERE site=? AND owner=?").run(
      action === "pause" ? null : build,
      id,
      user,
    );
    db.exec("COMMIT");
    return Response.json({ site: id });
  });
}

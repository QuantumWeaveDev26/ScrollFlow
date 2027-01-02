import { liveBuild, registry } from "@/lib/releases";
import { takeSlot, studioAllowed } from "@/lib/studioAccess";
import { readFile } from "node:fs/promises";
import path from "node:path";
type Ctx = { params: Promise<{ site: string }> };
const page = (body: string, status = 200) =>
  new Response(
    '<!doctype html><html lang="en"><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Contact the team</title><style>body{margin:0;background:#10151d;color:#edf4ff;font:16px/1.5 system-ui}main{max-width:480px;margin:6vh auto;padding:24px}label,input,textarea,button{display:block;width:100%;box-sizing:border-box}input,textarea,button{font:inherit;margin:5px 0 17px;background:#1e2a38;color:white;border:1px solid #536277;border-radius:12px;padding:13px}button{background:#acede0;color:#14312e;font-weight:700;cursor:pointer}a{color:#a9eede}</style><main>' +
      body +
      "</main></html>",
    {
      status,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex",
        "Content-Security-Policy":
          "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
      },
    },
  );
async function handle(req: Request, { params }: Ctx) {
  const { site } = await params;
  if (!/^live-[a-f0-9-]{36}$/.test(site)) return page("Site unavailable", 404);
  const build = liveBuild(site);
  if (!build) return page("Site offline", 404);
  const report = JSON.parse(
    await readFile(
      path.join(process.cwd(), "data", "sites", build, "report.json"),
      "utf8",
    ),
  );
  if (!report.enquiries) return page("Form unavailable", 404);
  const back =
    '<p><a href="/api/sites/' + site + '/index.html">← Back to website</a></p>';
  const booking = report.enquiries === "booking";
  const heading = booking ? "Request an appointment" : "Send an enquiry";
  if (req.method === "GET")
    return page(
      back +
        "<h1>" +
        heading +
        '</h1><form method="post"><input type="hidden" name="version" value="' +
        build +
        '"><label>Your email<input type=email autocomplete=email name=email maxlength=180 required></label>' +
        (booking
          ? '<label>Preferred day<input type=date name=day required></label><label>Preferred time and time zone<input name=time placeholder="10 am IST" maxlength=60 required></label><p>The team will confirm availability.</p>'
          : "") +
        "<label>How can we help?<textarea rows=5 required name=details maxlength=1500></textarea></label><button>" +
        heading +
        "</button></form>",
    );
  if (
    !studioAllowed(req) ||
    !req.headers.get("origin") ||
    !req.headers
      .get("content-type")
      ?.startsWith("application/x-www-form-urlencoded") ||
    Number(req.headers.get("content-length")) > 12000
  )
    return page("Invalid request", 403);
  if (!takeSlot("form:" + site, 25))
    return page("Please try again shortly.", 429);
  const f = await req.formData();
  const value = (k: string) => String(f.get(k) || "").trim();
  const email = value("email"),
    msg = value("details"),
    date = value("day"),
    time = value("time");
  if (value("version") !== build)
    return page("The website changed. Please reopen the form." + back, 409);
  if (
    !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ||
    email.length > 180 ||
    !msg ||
    msg.length > 1500 ||
    (booking &&
      (!/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        !Number.isFinite(Date.parse(date)) ||
        new Date(date).toISOString().slice(0, 10) !== date ||
        Date.parse(date) < Date.now() - 38 * 3600000 ||
        !time ||
        time.length > 60))
  )
    return page(
      "Check your email and requested details. Go back and try again." + back,
      400,
    );
  const details = booking ? date + " · " + time + "\n" + msg : msg;
  const saved = registry((db) =>
    db
      .prepare(
        "INSERT INTO inbox SELECT ?,site,current,?,?,?,?,0 FROM releases WHERE site=? AND current=?",
      )
      .run(
        crypto.randomUUID(),
        Date.now(),
        booking ? "appointment" : "contact",
        email,
        details,
        site,
        build,
      ),
  );
  if (!saved.changes) return page("The site has changed." + back, 409);
  return page(
    "<h1>Request received</h1><p>Your message is in the team’s inbox." +
      (booking ? " Your appointment still needs confirmation." : "") +
      "</p>" +
      back,
    201,
  );
}
export { handle as GET, handle as POST };

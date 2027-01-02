import { threeHash } from "@/lib/motion";
import { createHash } from "node:crypto";
import { liveBuild, registry } from "@/lib/releases";
import path from "node:path";
import { readFile, stat } from "node:fs/promises";
import { DatabaseSync } from "node:sqlite";
import { studioAllowed, takeSlot } from "@/lib/studioAccess";
type Ctx = { params: Promise<{ id: string; file: string }> };
const types: Record<string, string> = {
  html: "text/html; charset=utf-8",
  css: "text/css",
  js: "text/javascript",
  png: "image/png",
  obj: "text/plain",
  webm: "video/webm",
};
async function handle(req: Request, ctx: Ctx) {
  const { id, file } = await ctx.params;
  const reject = (status = 404) => new Response(null, { status });
  if (!studioAllowed(req) || !/^(?:live-)?[-a-f0-9]{36}$/.test(id))
    return reject();
  const live = id.startsWith("live-");
  const build = live ? liveBuild(id) : id;
  if (!build) return reject();
  const dir = path.join(process.cwd(), "data", "sites", build);
  try {
    if (
      !live &&
      Date.now() - (await stat(path.join(dir, "report.json"))).mtimeMs > 7200000
    )
      return reject(410);
    if (req.method === "GET") {
      if (!/^[a-z0-9-]+\.(html|js|css|png|webm|obj)$/.test(file))
        return reject();
      let data = await readFile(path.join(dir, "public", file));
      const report = file==="index.html" ? JSON.parse(await readFile(path.join(dir,"report.json"),"utf8")) : {};
      if(live && file==="index.html"){
        registry(db=>db.prepare("INSERT INTO visits VALUES(?,date('now'),1) ON CONFLICT(site,day) DO UPDATE SET views=views+1").run(id))
        if(report.enquiries){
          const link='<a class="sf-form" href="/connect/'+id+'">'+(report.enquiries==='booking'?'Request an appointment':'Send an enquiry')+'</a>'
          data=Buffer.from(data.toString().replace('<!--sf-inbox-->',()=>link))
        }
      }
      const original=report.original===true;
      const motion = report.template && report.motion===true ? data.toString().match(/<script>([\s\S]*?)<\/script>/)?.[1] : undefined;
      const policy = motion ? "sandbox allow-scripts; default-src 'none'; script-src '"+threeHash+"' 'sha256-"+createHash("sha256").update(motion).digest("base64")+"'" : "";
      const style =
        file === "index.html"
          ? data.toString().match(/<style>([\s\S]*?)<\/style>/)?.[1]
          : undefined;
      const stylePolicy = style
        ? " 'sha256-" +
          createHash("sha256").update(style).digest("base64") +
          "'"
        : "";
      return new Response(new Uint8Array(data), {
        headers: {
          "Content-Type": types[file.split(".")[1]],
          "Content-Security-Policy":
            motion ? policy+"; img-src data:; style-src"+stylePolicy+"; base-uri 'none'; frame-ancestors 'none'; form-action 'none'" :
            original ?
            "sandbox allow-scripts; default-src 'none'; script-src 'unsafe-inline' blob: https://cdn.jsdelivr.net https://unpkg.com https://www.gstatic.com; worker-src blob:; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src data: https://fonts.gstatic.com https://raw.githubusercontent.com; connect-src data: blob: https://raw.githubusercontent.com https://cdn.jsdelivr.net https://unpkg.com https://www.gstatic.com; img-src data: blob: https://raw.githubusercontent.com; media-src blob: https://raw.githubusercontent.com; frame-ancestors 'none'; base-uri 'none'; form-action 'none'" :
            "default-src 'none'; script-src 'self'; style-src 'self'" +
            stylePolicy +
            "; connect-src 'self'; img-src 'self'; media-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
          "Cache-Control": "private, no-store",
          "X-Robots-Tag": live ? "index, follow" : "noindex, nofollow",
        },
      });
    }
    if (
      !["contact", "order"].includes(file) ||
      req.headers.get("content-type") !== "application/json" ||
      Number(req.headers.get("content-length")) > 8000
    )
      return reject(400);
    if (
      JSON.parse(await readFile(path.join(dir, "report.json"), "utf8")).template
    )
      return reject();
    if (!takeSlot("forms", 30)) return reject(429);
    const { email, details, cart } = await req.json();
    if (
      typeof email !== "string" ||
      email.length > 200 ||
      !/^\S+@\S+\.\S+$/.test(email)
    )
      return reject(400);
    let total = 0,
      record = details;
    if (file === "order") {
      const products = JSON.parse(
        await readFile(path.join(dir, "products.json"), "utf8"),
      );
      if (
        !Array.isArray(cart) ||
        cart.length !== products.length ||
        !cart.some(Boolean) ||
        cart.some((n) => !Number.isInteger(n) || n < 0 || n > 99)
      )
        return reject(400);
      record = JSON.stringify(
        products.map((item: { price: number }, i: number) => {
          total += item.price * cart[i];
          return { ...item, qty: cart[i] };
        }),
      );
    } else if (
      typeof record !== "string" ||
      !record.trim() ||
      record.length > 2000
    )
      return reject(400);
    if (live) {
      const receipt = crypto.randomUUID();
      const saved = registry(
        (db) =>
          db
            .prepare(
              "INSERT INTO inbox SELECT ?,site,current,?,?,?,?,? FROM releases WHERE site=? AND current=?",
            )
            .run(receipt, Date.now(), file, email, record, total, id, build)
            .changes,
      );
      return saved
        ? Response.json({ id: receipt, total }, { status: 201 })
        : reject(409);
    }
    const db = new DatabaseSync(path.join(dir, "records", "site.sqlite"));
    const receipt = crypto.randomUUID();
    try {
      db.prepare(
        "INSERT INTO requests(id,kind,email,details,total) VALUES (?,?,?,?,?)",
      ).run(receipt, file, email, record, total);
    } finally {
      db.close();
    }
    return Response.json({ id: receipt, total }, { status: 201 });
  } catch {
    return reject(req.method === "GET" ? 404 : 400);
  }
}
export { handle as GET, handle as POST };

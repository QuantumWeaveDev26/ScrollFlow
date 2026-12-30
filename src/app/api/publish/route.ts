import { owner, registry } from "@/lib/releases";
import { spawn } from "node:child_process";
import { readFile, statfs, stat } from "node:fs/promises";
import path from "node:path";
import { studioAllowed as local, takeSlot } from "@/lib/studioAccess";
let busy = false;
export async function POST(req: Request) {
  if (
    !local(req) ||
    !req.headers.get("origin") ||
    req.headers.get("content-type") !== "application/json"
  )
    return new Response(null, { status: 403 });
  if (busy)
    return Response.json(
      { error: "A preview is being tested. Retry shortly." },
      { status: 409 },
    );
  if (!takeSlot("build", 8) || !takeSlot("hour", 50, 3600000))
    return Response.json(
      { error: "Build limit reached. Please retry later." },
      { status: 429 },
    );
  if (Number(req.headers.get("content-length")) > 200000)
    return new Response(null, { status: 413 });
  busy = true;
  try {
    if (process.env.STUDIO_ORIGIN) {
      const disk = await statfs(process.cwd());
      if (disk.bavail * disk.bsize < 2 * 1024 ** 3)
        return Response.json(
          { error: "Insufficient preview storage." },
          { status: 507 },
        );
    }
    const user = await owner();
    const raw = await req.text();
    if (raw.length > 80000 || !JSON.parse(raw)?.siteName)
      throw Error("Invalid site");
    const result = await new Promise<string>((resolve, reject) => {
      const child = spawn(process.execPath, ["studio-runtime/assemble.mjs"], {
        windowsHide: true,
        timeout: 100000,
        env: {
          NODE_ENV: process.env.NODE_ENV,
          PATH: process.env.PATH,
          HOME: process.env.HOME,
          USERPROFILE: process.env.USERPROFILE,
          LOCALAPPDATA: process.env.LOCALAPPDATA,
          SystemRoot: process.env.SystemRoot,
          TEMP: process.env.TEMP,
          TMP: process.env.TMP,
          STUDIO_ORIGIN: process.env.STUDIO_ORIGIN,
          CHROMIUM_PATH: process.env.CHROMIUM_PATH,
          SCROLLFLOW_AI_KEY: undefined,
          NODE_OPTIONS: undefined,
        },
      });
      let out = "",
        err = "";
      child.stdout.on("data", (s) => (out += s));
      child.stderr.on("data", (s) => (err += s));
      child.on("error", reject);
      child.on("close", (code) => {
        if (code) console.error(err);
        if (code === 0) resolve(out);
        else
          reject(
            Error("Build or browser checks failed. See local server logs."),
          );
      });
      child.stdin.on("error", reject);
      child.stdin.end(raw);
    });
    const report = JSON.parse(result);
    if (user && process.env.STUDIO_ORIGIN)
      registry((db) =>
        db
          .prepare("INSERT INTO builds VALUES(?,?,?,?)")
          .run(
            report.id,
            user,
            String(JSON.parse(raw).siteName).slice(0, 100),
            Date.now(),
          ),
      );
    if (process.env.STUDIO_ORIGIN)
      report.url = process.env.STUDIO_ORIGIN + "/api/sites/" + report.id;
    return Response.json(report);
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : "Could not publish" },
      { status: 422 },
    );
  } finally {
    busy = false;
  }
}
export async function GET(req: Request) {
  const query = new URL(req.url).searchParams,
    id = query.get("id") || "",
    file = query.get("file") || "site.zip";
  if (
    !local(req) ||
    !/^[-a-f0-9]{36}$/.test(id) ||
    ![
      "site.zip",
      "preview-390.png",
      "preview-768.png",
      "preview-1440.png",
    ].includes(file)
  )
    return new Response(null, { status: 404 });
  try {
    if (
      process.env.STUDIO_ORIGIN &&
      Date.now() -
        (
          await stat(
            path.join(process.cwd(), "data", "sites", id, "report.json"),
          )
        ).mtimeMs >
        7200000
    )
      return new Response(null, { status: 410 });
    const data = await readFile(
      path.join(process.cwd(), "data", "sites", id, file),
    );
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": file.endsWith("zip") ? "application/zip" : "image/png",
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return new Response(null, { status: 404 });
  }
}

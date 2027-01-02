import { readOriginal } from "@/lib/readOriginal";
import { originalCopy, renderOriginal } from "@/lib/original";
import { getTemplateBySlug } from "@/data/catalog";
import { templateSite } from "@/lib/templateSite";
import { studioAllowed, takeSlot } from "@/lib/studioAccess";
import { owner, registry } from "@/lib/releases";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

export async function POST(req: Request) {
  const fail = (error: string, status: number) =>
    Response.json({ error }, { status });
  if (
    !studioAllowed(req) ||
    req.headers.get("content-type") !== "application/json"
  )
    return fail("Invalid origin", 403);
  const user = await owner();
  if (!user) return fail("Sign in to publish this template.", 401);
  if (!takeSlot("template:" + user, 10))
    return fail("Please wait a minute.", 429);
  const raw = await req.text();
  if (raw.length > 24000) return fail("Shorten your text.", 413);
  const input = await Promise.resolve()
    .then(() => JSON.parse(raw))
    .catch(() => null);
  const item =
    typeof input?.slug === "string" ? getTemplateBySlug(input.slug) : null;
  const source = item ? await readOriginal(item) : undefined;
  const copy = input?.copy;
  if (
    !item ||
    !copy ||
    Array.isArray(copy) ||
    Object.values(copy).some((value) => typeof value !== "string") ||
    (copy.photo && copy.photo.length > 16000) ||
    !Object.keys(originalCopy(item, source)).every(
      (k) => typeof copy[k] === "string" && copy[k].length <= 1800,
    ) ||
    !copy.headline.trim() ||
    !copy.brandTitle.trim()
  )
    return fail("Check your brand, headline and text lengths.", 400);
  if (
    !source &&
    (!/^[^\s@?]+@[^\s@?]+\.[^\s@?]+$/.test(copy.contactEmail) ||
      copy.contactEmail === "hello@yourbrand.com")
  )
    return fail("Enter your own contact email before publishing.", 400);
  const html = source
    ? renderOriginal(item, source, copy)
    : templateSite(item, copy);
  const id = crypto.randomUUID();
  const dir = path.join(process.cwd(), "data", "sites", id);
  await mkdir(path.join(dir, "public"), { recursive: true });
  await writeFile(path.join(dir, "public", "index.html"), html);
  await writeFile(
    path.join(dir, "report.json"),
    JSON.stringify({
      id,
      original: !!source,
      motion: !source,
      template: item.slug,
      enquiries:
        !source && ["contact", "booking"].includes(copy.enquiries)
          ? copy.enquiries
          : false,
      names: ["index"],
    }),
  );
  registry((db) =>
    db
      .prepare("INSERT INTO builds VALUES(?,?,?,?)")
      .run(id, user, copy.brandTitle.slice(0, 100), Date.now()),
  );
  return Response.json({ id });
}

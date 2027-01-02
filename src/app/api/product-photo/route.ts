import sharp from "sharp";
import { owner } from "@/lib/releases";
import { studioAllowed, takeSlot } from "@/lib/studioAccess";

function configuration() {
  const {
    PRODUCT_PHOTO_URL: url,
    PRODUCT_PHOTO_KEY: key,
    PRODUCT_PHOTO_MODEL: model,
  } = process.env;
  if (!url || !key || !model) return;
  try {
    const u = new URL(url);
    if (u.username || u.password || u.search || u.hash) return;
    if (
      u.protocol !== "https:" &&
      !(u.protocol === "http:" && u.hostname === "127.0.0.1")
    )
      return;
    return { url, key, model };
  } catch {
    return;
  }
}
export async function GET() {
  return Response.json(
    { enabled: !!configuration() },
    { headers: { "Cache-Control": "no-store" } },
  );
}
export async function POST(req: Request) {
  const fail = (status: number, error: string) =>
    Response.json({ error }, { status });
  const config = configuration();
  if (!config) return fail(503, "Product photography is not configured.");
  if (
    !studioAllowed(req) ||
    req.headers.get("content-type") !== "application/json"
  )
    return fail(403, "Invalid request.");
  const user = await owner();
  if (!user) return fail(401, "Sign in to generate a product photo.");
  if (Number(req.headers.get("content-length")) > 4096)
    return fail(413, "Shorten the product description.");
  const body = await req.json().catch(() => null);
  if (
    typeof body?.description !== "string" ||
    !body.description.trim() ||
    body.description.length > 600
  )
    return fail(400, "Describe one product in up to 600 characters.");
  if (
    !takeSlot("product-photo:" + user, 3, 3600000) ||
    !takeSlot("product-photo", 10)
  )
    return fail(429, "Photo limit reached. Please try later.");
  try {
    const response = await fetch(config.url, {
      method: "POST",
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.any([req.signal, AbortSignal.timeout(110000)]),
      headers: {
        Authorization: "Bearer " + config.key,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: config.model,
        n: 1,
        prompt:
          "Photorealistic studio still life of a single product. Natural shadows, tactile materials, soft side lighting, seamless backdrop. No people or text. Product: " +
          body.description.trim(),
      }),
    });
    if (!response.ok || !response.body) throw Error();
    const reader = response.body.getReader(),
      chunks: Buffer[] = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > 16000000) {
        await reader.cancel();
        throw Error();
      }
      chunks.push(Buffer.from(value));
    }
    const encoded = JSON.parse(Buffer.concat(chunks).toString()).data?.[0]
      ?.b64_json;
    if (typeof encoded !== "string" || !encoded) throw Error();
    const bytes = Buffer.from(encoded, "base64");
    if (
      !["89504e47", "ffd8ff", "52494646"].some((m) =>
        bytes.subarray(0, 4).toString("hex").startsWith(m),
      )
    )
      throw Error();
    const image = sharp(bytes, { limitInputPixels: 16777216 });
    const info = await image.metadata();
    if (
      !["webp", "png", "jpeg"].includes(info.format) ||
      (info.pages || 1) !== 1
    )
      throw Error();
    for (const [width, quality] of [
      [480, 82],
      [410, 64],
      [340, 50],
      [256, 38],
    ]) {
      const photo =
        "data:image/webp;base64," +
        (
          await image
            .clone()
            .rotate()
            .resize(width, width, { fit: "inside", withoutEnlargement: true })
            .webp({ quality })
            .toBuffer()
        ).toString("base64");
      if (photo.length <= 15500)
        return Response.json(
          { photo },
          { headers: { "Cache-Control": "no-store" } },
        );
    }
  } catch {}
  return fail(
    502,
    "The photo service could not return a usable image. Your previous photo is unchanged.",
  );
}

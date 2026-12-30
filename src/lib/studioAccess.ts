export function studioAllowed(req: Request) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  const configured = process.env.STUDIO_ORIGIN;
  const valid = configured
    ? new URL(configured).host === host
    : /^127\.0\.0\.1:\d+$/.test(host || "");
  return (
    !!process.env.SCROLLFLOW_AI_KEY &&
    valid &&
    (!origin || origin === (configured || "http://" + host)) &&
    (req.method === "GET" || !!origin)
  );
}
const buckets = new Map<string, number[]>();
export function takeSlot(name: string, max: number, span = 60000) {
  const now = Date.now();
  const times = (buckets.get(name) || []).filter((t) => now - t < span);
  if (times.length >= max) return false;
  buckets.set(name, [...times, now]);
  return true;
}

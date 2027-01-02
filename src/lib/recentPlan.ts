// One completed plan per workflow and tab. Never share prompts between visitors.
function key(body: string) {
  return JSON.parse(body).copyOnly ? "sf:last-guided" : "sf:last-studio";
}
export function recentPlan(body: string) {
  try {
    const item = JSON.parse(sessionStorage.getItem(key(body)) || "null");
    if (item?.body === body && Date.now() < item.until) return item.plan;
  } catch {}
  return null;
}
export function rememberPlan(body: string, plan: unknown) {
  try {
    if (plan && typeof plan === "object" && Object.keys(plan).length)
      sessionStorage.setItem(
        key(body),
        JSON.stringify({ body, plan, until: Date.now() + 120000 }),
      );
  } catch {}
}

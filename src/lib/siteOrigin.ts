const production = "https://scrollflow.srv1871828.hstgr.cloud";
function canonicalOrigin() {
  try {
    const u = new URL(process.env.NEXT_PUBLIC_SITE_URL || production);
    if (
      u.protocol === "https:" &&
      !/^(localhost|127\.|\[::1\])/.test(u.hostname)
    )
      return u.origin;
  } catch {}
  return production;
}
export const SITE_URL = canonicalOrigin();

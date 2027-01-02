type Text = Record<string, string>;
const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
const instructions =
  /^(?:(?:please|let.s)\s+)?(?:create|design|build|make|write|develop|generate|launch)\b.{0,90}\b(?:website|web site|landing page|homepage|webpage)\b/i;
const filler =
  /\b(?:lorem ipsum|your (?:company|brand|business) name|insert (?:name|text)|as an ai|headline goes here)\b|\[(?:brand|company|name|headline)\]/i;
export function reviewPlan(
  plan: Text,
  fixed: Text,
  brief: string,
  english: boolean,
) {
  const issues = new Set<string>();
  const offers = [plan.service1, plan.service2, plan.service3].filter(
    (v) => typeof v === "string" && v.trim(),
  );
  if (!fixed.headline && typeof plan.headline === "string") {
    const title = plan.headline.trim();
    if (
      instructions.test(title) ||
      filler.test(title) ||
      normalize(title) === normalize(plan.name || "") ||
      normalize(title) === normalize(brief)
    ) {
      if (english && fixed.service1 && offers.length === 3) {
        plan.headline = offers.slice(0, 2).join(" & ");
        if (!fixed.intro && plan.name)
          plan.intro =
            plan.name +
            " offers " +
            offers.slice(0, 2).join(", ") +
            ", and " +
            offers[2] +
            ".";
      } else issues.add("headline");
    }
  }
  if (!fixed.service1 && new Set(offers.map(normalize)).size !== offers.length)
    issues.add("service titles");
  const seen = new Set<string>();
  for (const [field, value] of Object.entries(plan)) {
    if (typeof value !== "string" || Object.hasOwn(fixed, field)) continue;
    if (!value.trim() || filler.test(value) || instructions.test(value))
      issues.add(field);
    if (/^detail[123]$/.test(field)) {
      const v = normalize(value);
      if (seen.has(v) || offers.some((o) => normalize(o) === v))
        issues.add(field);
      seen.add(v);
    }
    if (/^answer[12]$/.test(field) && /[?？]$/.test(value.trim()))
      issues.add(field);
    if (/^(?:intro|story|detail[123]|answer[12]|headline)$/.test(field)) {
      for (const match of value.matchAll(
        /(?:[$€£₹]\s*\d[\d,.]*|\d[\d,.]*\s*%|\d+\+|\b(?:19|20)\d\d\b)/g,
      )) {
        if (!brief.includes(match[0])) issues.add(field);
      }
    }
  }
  return [...issues];
}

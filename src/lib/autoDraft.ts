import { recentPlan, rememberPlan } from "./recentPlan";
import type { CatalogItem } from "@/data/catalog";
import { defaults, templateSite, type Copy } from "./templateSite";

const map: Copy = {
  name: "brandTitle",
  label: "eyebrow",
  intro: "subtitle",
  button: "primaryCta",
  secondary: "secondaryCta",
};
export function mergeCopy(source: Copy, plan: Copy, locked: string[] = []) {
  const next = { ...source };
  for (const [key, value] of Object.entries(plan)) {
    const field = map[key] ?? key;
    if (
      Object.hasOwn(source, field) &&
      !locked.includes(field) &&
      !["contactEmail", "bgColor", "accentColor", "accentSecondary"].includes(
        field,
      ) &&
      typeof value === "string" &&
      value.trim()
    )
      next[field] = value.trim();
  }
  return next;
}
const topics: [RegExp, string][] = [
  [/\b(watch|watches|timepiece|horology)\b/i, "ora"],
  [/\b(hospital|clinic|doctor|medical|healthcare)\b/i, "somata"],
  [/\b(florist|flowers?|wellness|spa|yoga|beauty|skincare)\b/i, "envoi"],
  [/\b(architect\w*|interior\w*|real estate|property)\b/i, "house"],
  [/\b(soda|drinks?|beverage|juice|sparkling|kombucha)\b/i, "sprig"],
  [/\b(bakery|bread|pastr\w*|cakes?)\b/i, "bakery-tour"],
  [/\b(caf[eé]|coffee|roaster\w*)\b/i, "coffee"],
  [/\b(fashion|apparel|clothing|streetwear)\b/i, "future-fashion"],
  [/\b(fitness|gym|workout|trainers?)\b/i, "gym-flythrough"],
  [/\b(hotel|resort|hospitality)\b/i, "rann-mahal"],
  [/\b(agency|studio|designers?|portfolio)\b/i, "dipt"],
  [/\b(software|ai|saas|technology|platform|developer)\b/i, "synapse"],
];
export function ranked(items: CatalogItem[], brief: string) {
  const words = new Set(brief.toLowerCase().match(/[a-z]{4,}/g));
  const score = (t: CatalogItem) => {
    const terms = new Set(
      [t.title, t.category, ...t.tags, t.description]
        .join(" ")
        .toLowerCase()
        .match(/[a-z]{4,}/g),
    );
    return (
      [...words].filter((w) => terms.has(w)).length +
      (topics.some(([re, id]) => t.slug === id && re.test(brief)) ? 8 : 0)
    );
  };
  return [...items].sort((a, b) => score(b) - score(a)).slice(0, 3);
}
export async function inspectLayout(html: string, signal?: AbortSignal) {
  const frame = document.createElement("iframe");
  frame.setAttribute("sandbox", "allow-same-origin");
  frame.setAttribute("aria-hidden", "true");
  frame.style.cssText =
    "position:fixed;left:-10000px;top:0;width:1440px;height:850px;visibility:hidden;border:none;max-width:none";
  const loaded = new Promise<void>((ok, fail) => {
    const timer = setTimeout(
      () => fail(Error("Preview timed out. Retry your draft.")),
      10000,
    );
    frame.onload = () => {
      clearTimeout(timer);
      ok();
    };
  });
  frame.srcdoc = html;
  document.body.append(frame);
  try {
    await loaded;
    const doc = frame.contentDocument!;
    let penalty = 0;
    for (const width of [390, 768, 1440]) {
      signal?.throwIfAborted();
      frame.style.width = width + "px";
      const root = doc.documentElement;
      const title = doc.querySelector("h1")!;
      const rect = title.getBoundingClientRect();
      const lines =
        rect.height /
        parseFloat(frame.contentWindow!.getComputedStyle(title).lineHeight);
      const cta = doc.querySelector("main .cta")!.getBoundingClientRect();
      if (
        !rect.height ||
        root.scrollWidth > width + 1 ||
        !doc.querySelector("svg")?.getBoundingClientRect().width ||
        [...doc.links].some(
          (a) => a.hash && !doc.getElementById(a.hash.slice(1)),
        )
      )
        throw Error(
          "Check the headline and links. This design didn't pass the layout checks.",
        );
      penalty +=
        Math.max(0, lines - 3) * 5 + Math.max(0, cta.bottom - 850) / 20;
    }
    return penalty;
  } finally {
    frame.remove();
  }
}
export async function prepareDraft(
  items: CatalogItem[],
  brief: string,
  selected: string,
  exact: Copy,
  signal: AbortSignal,
  status: (s: string) => void,
) {
  const candidates = selected
    ? items.filter((t) => t.slug === selected)
    : ranked(items, brief);
  if (!candidates.length) throw Error("Choose an available template.");
  status("Writing the headline, services and calls to action…");
  const body = JSON.stringify({
    prompt: brief,
    copyOnly: true,
    background: true,
    brand: exact.brandTitle,
    headline: exact.headline,
    button: exact.primaryCta,
  });
  const request = (body: string, signal?: AbortSignal) =>
    fetch("/api/studio", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal,
      body,
    });
  let ticket = "";
  try {
    const cached = JSON.parse(sessionStorage.getItem("sf-pending") || "null");
    if (cached?.body === body) ticket = cached.ticket;
  } catch {}
  const recent = ticket ? null : recentPlan(body);
  let response = recent
    ? Response.json({ plan: recent })
    : await request(ticket ? JSON.stringify({ ticket }) : body, signal);
  let data = await response.json();
  if (response.status === 410 && ticket) {
    sessionStorage.removeItem("sf-pending");
    throw Error(
      "The previous draft expired. Your answers are saved. Create a new preview.",
    );
  }
  if (response.status === 202) {
    ticket = data.ticket || ticket;
    sessionStorage.setItem("sf-pending", JSON.stringify({ body, ticket }));
    const cancel = () => {
      sessionStorage.removeItem("sf-pending");
      void request(JSON.stringify({ ticket, cancel: true })).catch(() => {});
    };
    signal.addEventListener("abort", cancel, { once: true });
    try {
      while (response.status === 202) {
        status(
          data.state === "waiting"
            ? "Waiting for the next available writer…"
            : "Writing your website. You can refresh and resume in this tab.",
        );
        await new Promise((done) => setTimeout(done, 950));
        signal.throwIfAborted();
        response = await request(JSON.stringify({ ticket }), signal);
        data = await response.json();
      }
      sessionStorage.removeItem("sf-pending");
    } finally {
      signal.removeEventListener("abort", cancel);
    }
  }
  if (!response.ok) throw Error(data.error || "Could not write the draft.");
  const attempts = await Promise.all(
    candidates.map(async (t, i) => {
      status("Checking " + t.title + " on mobile, tablet and desktop…");
      const copy = mergeCopy(defaults(t), data.plan);
      copy.enquiries = /Website goal: Book appointments/i.test(brief)
        ? "booking"
        : "off";
      if (exact.whatsapp) copy.whatsapp = exact.whatsapp.replace(/\D/g, "");
      for (const k of ["brandTitle", "headline", "contactEmail", "primaryCta"])
        if (exact[k]?.trim()) copy[k] = exact[k].trim();
      try {
        let penalty = await inspectLayout(templateSite(t, copy), signal);
        if (
          penalty > 3 &&
          !exact.headline?.trim() &&
          /[:|–—]/.test(copy.headline)
        ) {
          status("Checking a shorter headline on small screens…");
          const shorter = {
            ...copy,
            headline: copy.headline.split(/[:|–—]/)[0].trim(),
          };
          if (
            shorter.headline.length >= 6 &&
            !/\b(and|to|in|for|or|the|with|of|a|your)$/i.test(shorter.headline)
          ) {
            const score = await inspectLayout(
              templateSite(t, shorter),
              signal,
            ).catch(() => Infinity);
            if (score < penalty) {
              copy.headline = shorter.headline;
              penalty = score;
            }
          }
        }
        return { slug: t.slug, copy, score: penalty + i * 4 };
      } catch (e) {
        if (signal.aborted || selected) throw e;
      }
    }),
  );
  const results = attempts.filter((r) => r !== undefined);
  if (!results.length)
    throw Error(
      "No layout passed. Shorten the headline or choose another template.",
    );
  signal.throwIfAborted();
  if (!recent) rememberPlan(body, data.plan);
  const best = results.sort((a, b) => a.score - b.score)[0];
  return {
    ...best,
    brief,
    checked: results.length,
    choices: results.map(({ slug, copy }) => ({
      slug,
      copy,
      title: candidates.find((t) => t.slug === slug)!.title,
    })),
    locked: Object.keys(exact).filter((k) => exact[k]?.trim()),
  };
}

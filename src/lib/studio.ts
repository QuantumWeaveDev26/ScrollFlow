import {
  THEME_PRESETS,
  type BuilderProject,
  type BuilderSection,
} from "./builderExport";

export function briefContext(p: BuilderProject) {
  const section = (type: BuilderSection["type"]) =>
    p.sections.find((s) => s.type === type);
  const hero = section("hero");
  const features = section("features");
  const flat: Record<string, string | undefined> = {
    name: p.siteName,
    layout: p.layout,
    art: p.art,
    accent: p.theme.accentColor,
    label: hero?.eyebrow,
    headline: hero?.heading,
    intro: hero?.subheading,
    button: hero?.primaryCtaLabel,
    services: features?.heading,
    aboutTitle: section("about")?.heading,
    story: section("about")?.body,
    closing: section("cta")?.heading,
  };
  features?.items?.forEach((item, i) => {
    flat["service" + (i + 1)] = item.title;
    flat["detail" + (i + 1)] = item.body;
  });
  section("faq")?.faqs?.forEach((item, i) => {
    flat["question" + (i + 1)] = item.question;
    flat["answer" + (i + 1)] = item.answer;
  });
  return flat;
}

export function applyPlan(
  p: BuilderProject,
  plan: Record<string, unknown>,
  fresh: boolean,
  prompt: string,
): BuilderProject {
  const read = (key: string, max = 240) => {
    const value = plan[key];
    if (typeof value !== "string") return "";
    const text = value.trim();
    if (
      /^(?:short eyebrow|label|business category|section title|your brand|heading|headline|placeholder|lorem ipsum|eyebrow)$/i.test(
        text,
      )
    )
      return "";
    if (key === "closing" && text.includes("@")) return "Get in touch";
    if (text.length <= max) return text;
    const clipped = text.slice(0, max - 1);
    const sentence = clipped.match(/^.*[.!?](?=\s|$)/)?.[0];
    return sentence || clipped.replace(/\s+\S*$/, "") + "…";
  };
  const name = read("name", 64) || (fresh ? "" : p.siteName);
  if (
    fresh &&
    (!name || !read("headline") || !read("intro") || !read("service1"))
  )
    throw Error("Incomplete design. Try a more specific brief.");
  const palette = Number(plan.palette);
  const theme = {
    ...(Number.isInteger(palette) && THEME_PRESETS[palette]
      ? THEME_PRESETS[palette].theme
      : fresh
        ? THEME_PRESETS[0].theme
        : p.theme),
  };
  if (/^#[a-f0-9]{6}$/i.test(read("accent")))
    theme.accentColor = read("accent");
  if (
    fresh &&
    /bakery|sourdough|bread|boulangerie/i.test(prompt) &&
    !/dark|black|violet|green|white|blue/i.test(prompt)
  ) {
    Object.assign(theme, THEME_PRESETS[4].theme, {
      bgColor: "#fff7e9",
      accentColor: "#973719",
      accentSecondary: "#a64727",
    });
  }
  const email = prompt.match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i)?.[0];
  const button = read("button", 40);
  const changes: Partial<
    Record<BuilderSection["type"], Partial<BuilderSection>>
  > = {};
  const hero = {
    eyebrow: read("label", 60),
    heading: read("headline", 120),
    subheading: read("intro"),
    primaryCtaLabel: button,
  };
  changes.hero = Object.fromEntries(Object.entries(hero).filter(([, v]) => v));
  const items = [1, 2, 3]
    .filter((i) => read("service" + i))
    .map((i) => ({
      id: "card" + i,
      title: read("service" + i, 70),
      body: read("detail" + i),
    }));
  changes.features = {
    ...(items.length || (!fresh && [1, 2, 3].some((i) => read("detail" + i)))
      ? { items }
      : {}),
    ...(read("services") ? { heading: read("services") } : {}),
  };
  changes.about = {
    ...(read("aboutTitle") ? { heading: read("aboutTitle") } : {}),
    ...(read("story") ? { body: read("story", 600) } : {}),
  };
  const faqs = [1, 2, 3]
    .filter((i) => read("question" + i) && read("answer" + i))
    .map((i) => ({
      id: "faq" + i,
      question: read("question" + i),
      answer: read("answer" + i),
    }));
  changes.faq =
    faqs.length ||
    (!fresh &&
      [1, 2, 3].some((i) => read("question" + i) || read("answer" + i)))
      ? { ...(fresh ? { heading: "Frequently asked questions" } : {}), faqs }
      : {};
  changes.cta = {
    ...(read("closing") ? { heading: read("closing") } : {}),
    ...(email
      ? {
          primaryCtaLabel: button || "Email us",
          primaryCtaHref: "mailto:" + email,
        }
      : {}),
  };
  changes.footer = {
    ...(email ? { email } : {}),
    ...(fresh || read("name") ? { heading: name, body: "© " + name } : {}),
  };
  const sections: BuilderSection[] = fresh ? [] : structuredClone(p.sections);
  for (const type of [
    "hero",
    "features",
    "about",
    "faq",
    "cta",
    "footer",
  ] as const) {
    const patch = changes[type]!;
    const existing = sections.find((s) => s.type === type);
    if (existing) {
      if (!fresh && patch.items)
        patch.items = [1, 2, 3]
          .map((i) => ({
            id: "card" + i,
            title: read("service" + i) || existing.items?.[i - 1]?.title || "",
            body: read("detail" + i) || existing.items?.[i - 1]?.body || "",
          }))
          .filter((a) => a.title);
      if (!fresh && patch.faqs)
        patch.faqs = [1, 2, 3]
          .map((i) => ({
            id: "faq" + i,
            question:
              read("question" + i) || existing.faqs?.[i - 1]?.question || "",
            answer: read("answer" + i) || existing.faqs?.[i - 1]?.answer || "",
          }))
          .filter((a) => a.question);
      Object.assign(existing, patch);
      continue;
    }
    if (!Object.keys(patch).length && !(fresh && type === "cta")) continue;
    const section: BuilderSection = {
      id: crypto.randomUUID(),
      type,
      heading: {
        hero: name,
        features: "What we offer",
        about: "About " + name,
        faq: "FAQ",
        cta: "Get in touch",
        footer: name,
      }[type],
      ...patch,
    };
    if (type === "hero")
      Object.assign(section, {
        primaryCtaLabel: button || "Explore",
        primaryCtaHref: email ? "#cta" : "#features",
      });
    if (type === "cta" && !email)
      Object.assign(section, {
        primaryCtaLabel: "Back to top",
        primaryCtaHref: "#hero",
      });
    sections.splice(
      type !== "footer" && sections.at(-1)?.type === "footer"
        ? sections.length - 1
        : sections.length,
      0,
      section,
    );
  }
  const products = fresh ? [] : structuredClone(p.products || []);
  const hidden = new Set(fresh ? [] : p.hiddenPages || []);
  for (const match of prompt.matchAll(
    /\b(remove|hide|delete|show|restore|add) (?:the )?(about|faq|shop|services)(?: page)?\b/gi,
  )) {
    const page = match[2].toLowerCase();
    if (/remove|hide|delete/i.test(match[1])) hidden.add(page);
    else hidden.delete(page);
  }
  const list = prompt.match(
    /(?:products|shop|prices|menu)\s*:\s*([^\n;]+)/i,
  )?.[1];
  if (list) {
    for (const line of list.split(",")) {
      const m = line
        .trim()
        .match(/^(.{1,60}?)\s*(?:[-:=]\s*)?(?:₹|INR|Rs\.?)?\s*(\d{1,8})\.?$/i);
      if (!m || Number(m[2]) < 1)
        throw Error(
          "Use Products: Bread ₹120, Cake ₹500 on a separate line. Enter whole rupees.",
        );
      const product = { name: m[1].trim(), price: Number(m[2]) };
      const index = products.findIndex(
        (a) => a.name.toLowerCase() === product.name.toLowerCase(),
      );
      if (index < 0) products.push(product);
      else products[index] = product;
    }
    hidden.delete("shop");
  }
  if (products.length > 24) throw Error("Choose up to 24 products.");
  if (products.length) {
    const priceSummary = products
      .map((item) => item.name + " ₹" + item.price)
      .join(" · ");
    for (const section of sections) {
      for (const item of section.items || []) {
        const product = products.find((a) =>
          item.title.toLowerCase().includes(a.name.toLowerCase()),
        );
        if (product && /(?:₹|INR|Rs\.?)\s*\d/i.test(item.body))
          item.body = item.body.replace(
            /(?:₹|INR|Rs\.?)\s*[\d,]+(?:\.\d+)?/gi,
            "₹" + product.price,
          );
      }
      for (const faq of section.faqs || [])
        if (
          /how much|price|cost|pricing/i.test(faq.question) ||
          /₹/.test(faq.answer)
        )
          faq.answer = priceSummary;
    }
  }
  const custom = prompt.match(/(?:^|[\n;])\s*form:\s*([^|\n;]+)\|([^\n;]+)/i);
  let requestForm = fresh ? undefined : p.requestForm;
  if (custom) {
    const fields = custom[2]
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean);
    if (
      !fields.length ||
      fields.length > 8 ||
      fields.some((v) => v.length > 45) ||
      custom[1].length > 42
    )
      throw Error("Use a short form name and one to eight fields.");
    requestForm = { title: custom[1].trim(), fields };
  } else if (/\b(booking|appointments?|reservations?)\b/i.test(prompt))
    requestForm = {
      title: "Booking request",
      fields: ["Name", "Preferred date", "Preferred time", "Service"],
    };
  if (/remove (?:the )?form/i.test(prompt)) requestForm = undefined;
  const art =
    fresh && /bakery|sourdough|bread/i.test(prompt)
      ? "loaf"
      : read("art") || (fresh ? "orbit" : p.art);
  const sceneData = plan.scene as BuilderProject["scene"];
  const scene =
    sceneData &&
    typeof sceneData.sky === "string" &&
    Array.isArray(sceneData.elements) &&
    sceneData.elements.length > 0
      ? { sky: sceneData.sky, elements: sceneData.elements.slice(0, 8) }
      : fresh
        ? undefined
        : p.scene;
  const customApp = prompt.match(/(?:^|[\n;])\s*app:\s*([^|\n;]+)\|([^\n;]+)/i);
  let app = fresh ? undefined : p.app;
  if (customApp || Array.isArray(plan.columns)) {
    const labels = customApp
      ? customApp[2].split(",")
      : (plan.columns as string[]);
    const columns = Array.from(
      new Set(
        labels
          .map((v) => String(v).trim().slice(0, 40))
          .filter(
            (v) => v && !/password|secret|status|credit card|token/i.test(v),
          ),
      ),
    ).slice(0, 8);
    if (columns.length)
      app = {
        title:
          customApp?.[1].trim().slice(0, 64) || read("appTitle", 64) || name,
        columns,
      };
  }
  if (/remove (?:the )?app/i.test(prompt)) app = undefined;
  const explicit = prompt
    .match(/\b(orbit|editorial|grid|center)\s+layout/i)?.[1]
    .toLowerCase() as BuilderProject["layout"];
  const layout =
    explicit ??
    (plan.layout === "grid" ||
    plan.layout === "orbit" ||
    plan.layout === "editorial" ||
    plan.layout === "center"
      ? plan.layout
      : fresh
        ? "center"
        : p.layout);
  return {
    ...p,
    products,
    app,
    scene,
    art,
    requestForm,
    hiddenPages: [...hidden],
    layout,
    siteName: name,
    theme,
    sections,
    tagline: read("intro") || (fresh ? "" : p.tagline),
    navCtaLabel: button || (fresh ? "Explore" : p.navCtaLabel),
    navCtaHref: email ? "#cta" : fresh ? "#features" : p.navCtaHref,
    showNavbar: fresh || p.showNavbar,
  };
}

import { writeFileSync, readFileSync } from "node:fs";
const e = (s) =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const color = (v, d) => (/^#[a-f0-9]{6}$/i.test(v) ? v : d);
function luminance(hex) {
  return hex
    .slice(1)
    .match(/../g)
    .reduce((sum, p, i) => {
      const c = parseInt(p, 16) / 255;
      return (
        sum +
        [0.2126, 0.7152, 0.0722][i] *
          (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
      );
    }, 0);
}
const ink = (bg) => (luminance(bg) > 0.179 ? "#000000" : "#ffffff");
export function pages(p, dir) {
  const write = (name, s) => writeFileSync(dir + "/" + name, s);
  const section = (type) => p.sections.find((s) => s.type === type) || {};
  const hero = section("hero"),
    features = section("features"),
    about = section("about"),
    faq = section("faq");
  const brand = e(p.siteName),
    email = e(section("footer").email);
  const layout = ["orbit", "editorial", "grid", "center"].includes(p.layout)
    ? p.layout
    : "grid";
  const bg = color(p.theme.bgColor, "#101118"),
    accent = color(p.theme.accentColor, "#beff91");
  const button =
    Math.abs(luminance(bg) - luminance(accent)) < 0.16 ? ink(bg) : accent;
  write(
    "site.css",
    ":root{--bg:" +
      bg +
      ";--ink:" +
      ink(bg) +
      ";--button:" +
      button +
      ";--on:" +
      ink(button) +
      ";--line:" +
      ink(bg) +
      "40}\n" +
      readFileSync("studio-runtime/site.css", "utf8"),
  );
  const products = p.products || [];
  if (
    !Array.isArray(products) ||
    products.length > 24 ||
    products.some(
      (a) =>
        !a.name ||
        !Number.isSafeInteger(a.price) ||
        a.price <= 0 ||
        a.price > 10000000,
    )
  )
    throw Error("Review product names and INR prices");
  if (products.length && faq.faqs)
    faq.faqs = faq.faqs.map((a) =>
      /price|pricing|how much|cost/i.test(a.question)
        ? {
            ...a,
            answer: products
              .map((item) => item.name + " ₹" + item.price)
              .join(" · "),
          }
        : a,
    );
  const cards =
    '<div class="cards">' +
    (features.items || [])
      .map(
        (a, i) =>
          '<article><p class="kicker">0' +
          (i + 1) +
          "</p><h2>" +
          e(a.title) +
          "</h2><p>" +
          e(a.body) +
          "</p></article>",
      )
      .join("") +
    "</div>";
  const link = (slug, label) =>
    '<a class="button" href="' + slug + '.html">' + e(label) + " →</a>";
  const msg =
    '<label>Email<input name="email" type="email" autocomplete="email" required maxlength="200"></label>';
  const content = {
    index: [
      "Home",
      '<section class="hero"><div><p class="kicker">' +
        e(hero.eyebrow || brand.replaceAll("&amp;", "&")) +
        "</p><h1>" +
        e(hero.heading || p.siteName) +
        "</h1><p>" +
        e(hero.subheading || p.tagline) +
        "</p>" +
        link(
          products.length ? "shop" : "contact",
          products.length ? "Shop now" : hero.primaryCtaLabel || "Contact us",
        ) +
        '</div><video muted playsinline loop poster="cover.png" src="motion.webm" aria-hidden="true"></video></section>' +
        cards,
    ],
    services: [
      "Services",
      "<h1>" +
        e(features.heading || "Services") +
        "</h1>" +
        cards +
        link("contact", "Ask about services"),
    ],
    about: [
      "About",
      '<section class="hero"><div><h1>' +
        e(about.heading || "About " + p.siteName) +
        "</h1><p>" +
        e(about.body || p.tagline) +
        "</p>" +
        link("contact", "Get in touch") +
        '</div><img src="cover.png" alt=""></section>',
    ],
    faq: [
      "FAQ",
      "<h1>" +
        e(faq.heading || "FAQ") +
        "</h1>" +
        (faq.faqs || [])
          .map(
            (a) =>
              "<details><summary>" +
              e(a.question) +
              "</summary><p>" +
              e(a.answer) +
              "</p></details>",
          )
          .join(""),
    ],
    contact: [
      "Contact",
      "<h1>" +
        e(section("cta").heading || "Contact us") +
        "</h1><p>" +
        email +
        '</p><form action="contact" method="post">' +
        msg +
        '<label>Message<textarea required rows="5" maxlength="2000" name="details"></textarea></label><button>Send message</button><output aria-live="polite"></output></form>',
    ],
  };
  if (p.app) {
    const { title, columns } = p.app;
    if (
      typeof title !== "string" ||
      !Array.isArray(columns) ||
      !columns.length ||
      columns.length > 8 ||
      columns.some((v) => typeof v !== "string" || v.length > 40)
    )
      throw Error("Invalid workspace schema");
    const fields = columns
      .map((name) => {
        const type = /date|deadline/i.test(name)
          ? "date"
          : /price|qty|amount|quantity|stock|budget/i.test(name)
            ? "number"
            : /email/i.test(name)
              ? "email"
              : "text";
        return (
          "<label>" +
          e(name) +
          '<input name="' +
          e(name) +
          '" type="' +
          type +
          '" maxlength="180" required ' +
          (type === "number" ? 'step="any"' : "") +
          "></label>"
        );
      })
      .join("");
    content.app = [
      "App",
      '<p class="kicker">Personal workspace</p><h1>' +
        e(title) +
        '</h1><p>Records stay in this browser for this site. Export a copy before changing builds.</p><form id="editor">' +
        fields +
        '<div class="row"><button>Add record</button><button type="button" id="cancel">Clear</button></div></form><p role="status" id="notice"></p><div class="row"><label>Search records<input id="search" type="search"></label><label>Status <select id="filter"><option value="all">All</option><option>Open</option><option>Done</option></select></label><button id="export">Export JSON</button></div><p id="summary"></p><div class="cards" id="list"></div>',
    ];
    content.index[1] = content.index[1].replace(
      /<a class="button".*?<\/a>/,
      link("app", "Open app"),
    );
  }
  if (p.requestForm) {
    const { title, fields } = p.requestForm;
    if (
      !Array.isArray(fields) ||
      fields.length > 8 ||
      fields.some((f) => typeof f !== "string" || f.length > 45)
    )
      throw Error("Invalid form");
    const fieldsHtml = fields
      .map((label, i) => {
        const type = /date/i.test(label)
          ? "date"
          : /time/i.test(label)
            ? "time"
            : /quantity|number of/i.test(label)
              ? "number"
              : "text";
        return (
          "<label>" +
          e(label) +
          '<input required maxlength="160" type="' +
          type +
          '" name="field' +
          i +
          '"></label>'
        );
      })
      .join("");
    content.request = [
      "Request",
      "<h1>" +
        e(title) +
        '</h1><p>Submitting a request does not confirm availability.</p><form data-request="true" action="contact" method="post">' +
        msg +
        fieldsHtml +
        '<button>Submit request</button><output aria-live="polite"></output></form>',
    ];
    if (!products.length)
      content.index[1] = content.index[1].replace(
        'href="contact.html"',
        'href="request.html"',
      );
  }
  if (!faq.faqs?.length) delete content.faq;
  if (!features.items?.length) delete content.services;
  if (products.length)
    content.shop = [
      "Shop",
      '<h1>Shop</h1><form action="order" method="post">' +
        products
          .map(
            (a) =>
              '<label class="row">' +
              e(a.name) +
              " · ₹" +
              a.price +
              '<input type="number" value="0" min="0" max="99" required data-price="' +
              a.price +
              '"></label>',
          )
          .join("") +
        '<strong>Total <span id="total">₹0</span></strong>' +
        msg +
        '<p>Order request only. No payment will be collected.</p><button>Place order</button><output aria-live="polite"></output></form>',
    ];
  for (const slug of p.hiddenPages || [])
    if (["services", "faq", "about", "shop"].includes(slug))
      delete content[slug];
  if (!content.shop)
    content.index[1] = content.index[1]
      .replace('href="shop.html"', 'href="contact.html"')
      .replace("Shop now →", "Contact us →");
  for (const [slug, [title, html]] of Object.entries(content)) {
    const description =
      (slug === "index" ? "" : title + " · ") +
      e(String(p.tagline || hero.subheading || p.siteName).slice(0, 155));
    const nav = Object.keys(content)
      .map(
        (key) =>
          '<a href="' +
          key +
          '.html"' +
          (key === slug ? ' aria-current="page"' : "") +
          ">" +
          content[key][0] +
          "</a>",
      )
      .join("");
    write(
      slug + ".html",
      '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' +
        brand +
        " · " +
        title +
        '</title><meta name="description" content="' +
        description +
        '"><meta property="og:title" content="' +
        brand +
        " · " +
        title +
        '"><meta property="og:description" content="' +
        description +
        '"><meta property="og:type" content="website"><meta name="theme-color" content="' +
        bg +
        '"><link rel="icon" href="cover.png"><link rel="stylesheet" href="site.css"><script defer src="' +
        (slug === "app" ? "workspace.js" : "site.js") +
        '"></script></head><body class="' +
        layout +
        '"><header><a class="brand" href="index.html">' +
        brand +
        "</a><nav>" +
        nav +
        "</nav></header><main>" +
        html +
        "</main><footer><span>© " +
        brand +
        '</span><a href="contact.html">Contact →</a></footer></body></html>',
    );
  }
  return Object.keys(content);
}

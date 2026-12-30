export type BuilderSectionType =
  | "hero"
  | "features"
  | "stats"
  | "about"
  | "faq"
  | "cta"
  | "footer";

export interface BuilderCardItem {
  id: string;
  title: string;
  body: string;
}

export interface BuilderStatItem {
  id: string;
  value: string;
  label: string;
}

export interface BuilderFaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface BuilderSection {
  id: string;
  type: BuilderSectionType;
  eyebrow?: string;
  heading: string;
  subheading?: string;
  body?: string;
  primaryCtaLabel?: string;
  primaryCtaHref?: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
  imageUrl?: string;
  items?: BuilderCardItem[];
  stats?: BuilderStatItem[];
  faqs?: BuilderFaqItem[];
  email?: string;
}

export interface BuilderTheme {
  bgColor: string;
  surfaceColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  accentSecondary: string;
  fontPair: "bricolage" | "serif" | "mono";
  isLight: boolean;
}

export interface BuilderProject {
  layout?: "orbit" | "editorial" | "center" | "grid";
  products?: {name:string;price:number}[];
  hiddenPages?: string[];
  scene?: {sky:string;elements: {shape:string;x:number;y:number;size:number;tone:string}[]};
  app?:{title:string;columns:string[]};
  art?: string;
  requestForm?:{title:string;fields:string[]};
  siteName: string;
  tagline: string;
  navCtaLabel: string;
  navCtaHref: string;
  showNavbar: boolean;
  theme: BuilderTheme;
  sections: BuilderSection[];
}

export const THEME_PRESETS: Array<{ name: string; theme: BuilderTheme }> = [
  {
    name: "Obsidian Tide",
    theme: {
      bgColor: "#07080a",
      surfaceColor: "#101318",
      textColor: "#f3f5f8",
      mutedColor: "#9aa2ad",
      accentColor: "#8bf3e6",
      accentSecondary: "#46b7ff",
      fontPair: "bricolage",
      isLight: false,
    },
  },
  {
    name: "Amber Dusk",
    theme: {
      bgColor: "#0c0907",
      surfaceColor: "#18120e",
      textColor: "#faf4ec",
      mutedColor: "#b5a697",
      accentColor: "#fbbf24",
      accentSecondary: "#f97316",
      fontPair: "serif",
      isLight: false,
    },
  },
  {
    name: "Emerald Studio",
    theme: {
      bgColor: "#060b0a",
      surfaceColor: "#0d1614",
      textColor: "#eefaf6",
      mutedColor: "#94ada5",
      accentColor: "#5eead4",
      accentSecondary: "#10b981",
      fontPair: "bricolage",
      isLight: false,
    },
  },
  {
    name: "Royal Violet",
    theme: {
      bgColor: "#08070f",
      surfaceColor: "#121020",
      textColor: "#f4f2ff",
      mutedColor: "#a29db8",
      accentColor: "#c4b5fd",
      accentSecondary: "#6366f1",
      fontPair: "mono",
      isLight: false,
    },
  },
  {
    name: "Clean Light",
    theme: {
      bgColor: "#f8fafc",
      surfaceColor: "#ffffff",
      textColor: "#0f172a",
      mutedColor: "#475569",
      accentColor: "#0ea5e9",
      accentSecondary: "#2563eb",
      fontPair: "bricolage",
      isLight: true,
    },
  },
];

export const makeId = (prefix: string) =>
  `${prefix}-${Math.random().toString(36).slice(2, 8)}`;

export function createSection(type: BuilderSectionType): BuilderSection {
  switch (type) {
    case "hero":
      return {
        id: makeId("hero"),
        type: "hero",
        eyebrow: "NEW LAUNCH",
        heading: "Design websites that move with intent.",
        subheading:
          "Build, customize, and launch a clean, responsive website directly inside ScrollFlow — ready for Hostinger or any static host.",
        primaryCtaLabel: "Get Started →",
        primaryCtaHref: "#cta",
        secondaryCtaLabel: "Explore Features",
        secondaryCtaHref: "#features",
      };
    case "features":
      return {
        id: makeId("features"),
        type: "features",
        eyebrow: "CAPABILITIES",
        heading: "Everything you need to ship fast",
        subheading: "Clean architecture, responsive grids, and effortless editing.",
        items: [
          {
            id: makeId("card"),
            title: "Fast Performance",
            body: "Zero bloated frameworks. Lightweight HTML & CSS tuned for crisp 60fps scrolling.",
          },
          {
            id: makeId("card"),
            title: "Responsive by Default",
            body: "Fluid typography and adaptive layouts that look sharp on desktop, tablet, and phone.",
          },
          {
            id: makeId("card"),
            title: "Launch Ready",
            body: "Export a single self-contained HTML file or React TSX component in one click.",
          },
        ],
      };
    case "stats":
      return {
        id: makeId("stats"),
        type: "stats",
        eyebrow: "IMPACT",
        heading: "Built for real momentum",
        stats: [
          { id: makeId("stat"), value: "99%", label: "Lighthouse score" },
          { id: makeId("stat"), value: "< 1s", label: "First contentful paint" },
          { id: makeId("stat"), value: "24/7", label: "Global uptime" },
          { id: makeId("stat"), value: "1-Click", label: "Export & deploy" },
        ],
      };
    case "about":
      return {
        id: makeId("about"),
        type: "about",
        eyebrow: "OUR STORY",
        heading: "Crafted for clarity and speed.",
        body: "Replace this copy with your brand story, mission, or product overview. Every detail — colors, typography, spacing, and sections — updates live inside the ScrollFlow builder.",
      };
    case "faq":
      return {
        id: makeId("faq"),
        type: "faq",
        eyebrow: "FAQ",
        heading: "Common questions",
        faqs: [
          {
            id: makeId("faq-item"),
            question: "Can I host this on Hostinger?",
            answer: "Yes. Click Download HTML and upload index.html straight to your public_html folder.",
          },
          {
            id: makeId("faq-item"),
            question: "Is it mobile responsive?",
            answer: "Every section uses fluid typography and responsive CSS grids out of the box.",
          },
        ],
      };
    case "cta":
      return {
        id: makeId("cta"),
        type: "cta",
        eyebrow: "READY TO LAUNCH",
        heading: "Start building something unforgettable today.",
        subheading: "Get in touch or launch your next release in minutes.",
        primaryCtaLabel: "Contact Us →",
        primaryCtaHref: "mailto:hello@yourbrand.com",
      };
    case "footer":
      return {
        id: makeId("footer"),
        type: "footer",
        heading: "Your Brand",
        body: "© 2026 Your Brand. All rights reserved.",
        email: "hello@yourbrand.com",
      };
  }
}

export const STARTER_PROJECTS: Array<{
  id: string;
  label: string;
  description: string;
  project: BuilderProject;
}> = [
  {
    id: "saas",
    label: "SaaS Launch",
    description: "Hero, stats, features, FAQ, CTA & footer",
    project: {
      siteName: "NovaFlow",
      tagline: "Modern software platform",
      navCtaLabel: "Start Free →",
      navCtaHref: "#cta",
      showNavbar: true,
      theme: THEME_PRESETS[0].theme,
      sections: [
        createSection("hero"),
        createSection("stats"),
        createSection("features"),
        createSection("faq"),
        createSection("cta"),
        { ...createSection("footer"), heading: "NovaFlow", body: "© 2026 NovaFlow. All rights reserved." },
      ],
    },
  },
  {
    id: "studio",
    label: "Creative Studio",
    description: "Warm amber editorial portfolio & services",
    project: {
      siteName: "Atelier Loom",
      tagline: "Brand & web studio",
      navCtaLabel: "Book a Call",
      navCtaHref: "#cta",
      showNavbar: true,
      theme: THEME_PRESETS[1].theme,
      sections: [
        {
          ...createSection("hero"),
          eyebrow: "DESIGN STUDIO",
          heading: "Digital craft with lasting weight.",
          subheading: "We partner with ambitious founders to design memorable websites, brands, and interactive launches.",
          primaryCtaLabel: "Start a Project →",
          secondaryCtaLabel: "Our Work",
        },
        {
          ...createSection("about"),
          eyebrow: "PHILOSOPHY",
          heading: "Quiet confidence, sharp execution.",
          body: "We combine editorial typography, purposeful motion, and fast engineering so every launch feels considered rather than templated.",
        },
        createSection("features"),
        createSection("cta"),
        { ...createSection("footer"), heading: "Atelier Loom", body: "© 2026 Atelier Loom. All rights reserved." },
      ],
    },
  },
  {
    id: "light-brand",
    label: "Minimal Light",
    description: "Clean bright layout for agencies & products",
    project: {
      siteName: "Solstice",
      tagline: "Clean product landing",
      navCtaLabel: "Try Solstice",
      navCtaHref: "#cta",
      showNavbar: true,
      theme: THEME_PRESETS[4].theme,
      sections: [
        {
          ...createSection("hero"),
          eyebrow: "INTRODUCING 2.0",
          heading: "Simple tools for focused teams.",
          subheading: "Everything your team needs to plan, ship, and measure progress — without clutter.",
          primaryCtaLabel: "Launch Workspace →",
          secondaryCtaLabel: "See How It Works",
        },
        createSection("features"),
        createSection("stats"),
        createSection("cta"),
        { ...createSection("footer"), heading: "Solstice", body: "© 2026 Solstice Inc. All rights reserved." },
      ],
    },
  },
  {
    id: "blank",
    label: "Blank Canvas",
    description: "Start minimal with Hero + Footer",
    project: {
      siteName: "My Website",
      tagline: "Built with ScrollFlow",
      navCtaLabel: "Contact",
      navCtaHref: "#footer",
      showNavbar: true,
      theme: THEME_PRESETS[0].theme,
      sections: [
        {
          ...createSection("hero"),
          eyebrow: "WELCOME",
          heading: "Your headline goes here.",
          subheading: "Add sections from the left panel to build your complete website live.",
        },
        { ...createSection("footer"), heading: "My Website", body: "© 2026 My Website. All rights reserved." },
      ],
    },
  },
];

function escapeHtml(input: string): string {
  return String(input ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function getFontStack(pair: BuilderTheme["fontPair"]) {
  if (pair === "serif") {
    return {
      importUrl:
        "https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700&family=Space+Mono:wght@400;700&display=swap",
      display: '"Instrument Serif", Georgia, serif',
      displayWeight: 400,
    };
  }
  if (pair === "mono") {
    return {
      importUrl:
        "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Inter:wght@400;500;600;700&family=Space+Mono:wght@400;700&display=swap",
      display: '"Space Grotesk", system-ui, sans-serif',
      displayWeight: 700,
    };
  }
  return {
    importUrl:
      "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;800&family=Inter:wght@400;500;600;700&family=Space+Mono:wght@400;700&display=swap",
    display: '"Bricolage Grotesque", system-ui, sans-serif',
    displayWeight: 800,
  };
}

export function generateBuilderHtml(project: BuilderProject): string {
  const { theme } = project;
  const fonts = getFontStack(theme.fontPair);
  const borderCol = theme.isLight ? "rgba(15,23,42,0.12)" : "rgba(255,255,255,0.1)";
  const headerBg = theme.isLight ? "rgba(248,250,252,0.82)" : "rgba(7,8,10,0.78)";
  const cardBg = theme.isLight ? "#ffffff" : "rgba(255,255,255,0.03)";
  const btnText = theme.isLight ? "#ffffff" : "#06080b";
  const siteName = escapeHtml(project.siteName || "My Website");

  const NAV_LABELS: Record<string, string> = {
    features: "Features",
    stats: "Stats",
    about: "About",
    faq: "FAQ",
    cta: "CTA",
  };
  const navLinks = project.sections
    .filter((s) => s.type !== "hero" && s.type !== "footer")
    .slice(0, 4)
    .map((s) => `<a href="#${s.type}">${escapeHtml(NAV_LABELS[s.type] ?? (s.type.charAt(0).toUpperCase() + s.type.slice(1)))}</a>`)
    .join("");

  const renderSection = (s: BuilderSection): string => {
    const ey = s.eyebrow ? `<div class="eyebrow">${escapeHtml(s.eyebrow)}</div>` : "";
    const hd = escapeHtml(s.heading);
    const sub = s.subheading ? `<p class="sub">${escapeHtml(s.subheading)}</p>` : "";

    switch (s.type) {
      case "hero":
        return `
  <section id="hero" class="hero">
    ${s.imageUrl ? `<img class="hero-bg" src="${escapeHtml(s.imageUrl)}" alt="" />` : ""}
    <div class="hero-glow"></div>
    ${project.layout==="orbit" ? `<svg class="orbit" aria-hidden="true" viewBox="-240 -240 480 480" fill="none" stroke="currentColor">${Array.from({length:42},(_,i)=>`<ellipse rx="216" ry="${55+i*2}" transform="rotate(${i*4})" opacity=".48"/>`).join("")}</svg>`:""}
    <div class="hero-fade"></div>
    <div class="wrap hero-inner">
      ${ey}
      <h1>${hd}</h1>
      ${sub}
      <div class="actions">
        ${s.primaryCtaLabel ? `<a href="${escapeHtml(s.primaryCtaHref || "#cta")}" class="btn-1">${escapeHtml(s.primaryCtaLabel)}</a>` : ""}
        ${s.secondaryCtaLabel ? `<a href="${escapeHtml(s.secondaryCtaHref || "#features")}" class="btn-2">${escapeHtml(s.secondaryCtaLabel)}</a>` : ""}
      </div>
    </div>
  </section>`;

      case "features":
        return `
  <section id="features" class="band">
    <div class="wrap">
      ${ey}
      <h2>${hd}</h2>
      ${sub}
      <div class="grid-3">
        ${(s.items || [])
          .map(
            (it, idx) => `
        <div class="card">
          <div class="idx">0${idx + 1}</div>
          <h3>${escapeHtml(it.title)}</h3>
          <p>${escapeHtml(it.body)}</p>
        </div>`
          )
          .join("")}
      </div>
    </div>
  </section>`;

      case "stats":
        return `
  <section id="stats" class="band">
    <div class="wrap">
      ${ey}
      <h2>${hd}</h2>
      <div class="stats-grid">
        ${(s.stats || [])
          .map(
            (st) => `
        <div class="stat-card">
          <div class="stat-val">${escapeHtml(st.value)}</div>
          <div class="stat-lbl">${escapeHtml(st.label)}</div>
        </div>`
          )
          .join("")}
      </div>
    </div>
  </section>`;

      case "about":
        return `
  <section id="about" class="band">
    <div class="wrap about-box">
      ${ey}
      <h2>${hd}</h2>
      <p class="about-body">${escapeHtml(s.body || "")}</p>
    </div>
  </section>`;

      case "faq":
        return `
  <section id="faq" class="band">
    <div class="wrap faq-wrap">
      ${ey}
      <h2>${hd}</h2>
      <div class="faq-list">
        ${(s.faqs || [])
          .map(
            (f) => `
        <details class="faq-item">
          <summary>${escapeHtml(f.question)}</summary>
          <p>${escapeHtml(f.answer)}</p>
        </details>`
          )
          .join("")}
      </div>
    </div>
  </section>`;

      case "cta":
        return `
  <section id="cta" class="band">
    <div class="wrap">
      <div class="cta-box">
        ${ey}
        <h2>${hd}</h2>
        ${sub}
        ${s.primaryCtaLabel ? `<a href="${escapeHtml(s.primaryCtaHref || "#footer")}" class="btn-1" style="margin-top: 22px;">${escapeHtml(s.primaryCtaLabel)}</a>` : ""}
      </div>
    </div>
  </section>`;

      case "footer":
        return `
  <footer id="footer">
    <div class="wrap foot-row">
      <div>
        <div class="brand">${escapeHtml(s.heading || project.siteName)}</div>
        <div class="foot-copy">${escapeHtml(s.body || "")}</div>
      </div>
      ${s.email ? `<a href="mailto:${escapeHtml(s.email)}" class="foot-mail">${escapeHtml(s.email)}</a>` : ""}
    </div>
  </footer>`;
    }
  };

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${siteName}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="${fonts.importUrl}" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html { scroll-behavior: smooth; }
    body {
      background: ${theme.bgColor};
      color: ${theme.textColor};
      font-family: Inter, system-ui, sans-serif;
      line-height: 1.6;
      overflow-x: hidden;
      min-height: 100vh;
    }
    .wrap { max-width: 1120px; margin: 0 auto; padding: 0 24px; }
    header {
      position: sticky; top: 0; z-index: 30;
      background: ${headerBg};
      backdrop-filter: blur(14px);
      border-bottom: 1px solid ${borderCol};
    }
    .nav { height: 64px; display: flex; align-items: center; justify-content: space-between; gap: 16px; }
    .brand { font-family: ${fonts.display}; font-weight: ${fonts.displayWeight}; font-size: 20px; letter-spacing: -0.02em; }
    .nav-links { display: flex; gap: 22px; font-size: 13.5px; color: ${theme.mutedColor}; }
    .nav-links a { color: inherit; text-decoration: none; transition: color .15s; }
    .nav-links a:hover { color: ${theme.textColor}; }
    @media (max-width: 680px) { .nav-links { display: none; } }
    .btn-1 {
      display: inline-flex; align-items: center; justify-content: center;
      padding: 12px 24px; border-radius: 9999px;
      background: linear-gradient(100deg, ${theme.accentColor}, ${theme.accentSecondary});
      color: ${btnText}; font-weight: 700; font-size: 14px; text-decoration: none;
      transition: transform .18s ease, box-shadow .18s ease;
    }
    .btn-1:hover { transform: translateY(-1px); box-shadow: 0 12px 30px -10px ${theme.accentSecondary}88; }
    .btn-2 {
      display: inline-flex; align-items: center; justify-content: center;
      padding: 12px 24px; border-radius: 9999px;
      border: 1px solid ${borderCol}; background: ${cardBg};
      color: ${theme.textColor}; font-weight: 500; font-size: 14px; text-decoration: none;
    }
    .hero { position: relative; min-height: 78vh; display: grid; place-items: center; padding: 84px 0; text-align: center; overflow: hidden; }
    .hero-bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: ${theme.isLight ? "0.14" : "0.28"}; }
    .hero-glow { position: absolute; inset: 0; background: ${theme.isLight ? "linear-gradient(180deg, rgba(248,250,252,0.55) 0%, rgba(248,250,252,0.72) 100%), " : "linear-gradient(180deg, rgba(7,8,10,0.48) 0%, rgba(7,8,10,0.72) 100%), "}radial-gradient(60% 55% at 50% 18%, ${theme.accentSecondary}36, transparent 72%); pointer-events: none; }
    .hero-fade { position: absolute; inset-inline: 0; bottom: 0; height: 140px; background: linear-gradient(to bottom, transparent, ${theme.bgColor}); pointer-events: none; }
    .hero-inner { position: relative; z-index: 2; max-width: 820px; }
    .eyebrow {
      font-family: "Space Mono", monospace; font-size: 11px; letter-spacing: 0.22em;
      text-transform: uppercase; color: ${theme.accentSecondary}; margin-bottom: 14px;
    }
    h1 {
      font-family: ${fonts.display}; font-weight: ${fonts.displayWeight};
      font-size: clamp(2.6rem, 6.8vw, 5rem); line-height: 0.98; letter-spacing: -0.03em; margin-bottom: 18px;
    }
    h2 {
      font-family: ${fonts.display}; font-weight: ${fonts.displayWeight};
      font-size: clamp(1.9rem, 4vw, 3rem); line-height: 1.05; letter-spacing: -0.025em; margin-bottom: 12px;
    }
    .sub { color: ${theme.mutedColor}; font-size: 16.5px; max-width: 620px; margin: 0 auto 28px; }
    .band .sub { margin: 0 0 28px; }
    .actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; }
    .band { padding: 72px 0; border-top: 1px solid ${borderCol}; }
    .grid-3 { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 18px; margin-top: 28px; }
    .card {
      padding: 26px; border-radius: 18px; background: ${cardBg};
      border: 1px solid ${borderCol};
    }
    .card .idx { font-family: "Space Mono", monospace; font-size: 11px; color: ${theme.accentColor}; }
    .card h3 { font-family: ${fonts.display}; font-size: 21px; margin: 10px 0 8px; }
    .card p { font-size: 14px; color: ${theme.mutedColor}; }
    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 16px; margin-top: 26px; }
    .stat-card { padding: 24px; border-radius: 16px; background: ${cardBg}; border: 1px solid ${borderCol}; }
    .stat-val { font-family: ${fonts.display}; font-weight: ${fonts.displayWeight}; font-size: clamp(2rem, 3.8vw, 2.8rem); color: ${theme.accentColor}; line-height: 1.05; }
    .stat-lbl { font-size: 13px; color: ${theme.mutedColor}; margin-top: 6px; }
    .about-box { max-width: 780px; }
    .about-body { font-size: 17px; color: ${theme.mutedColor}; line-height: 1.75; margin-top: 14px; }
    .faq-wrap { max-width: 760px; }
    .faq-list { display: grid; gap: 12px; margin-top: 24px; }
    .faq-item { padding: 18px 20px; border-radius: 14px; background: ${cardBg}; border: 1px solid ${borderCol}; }
    .faq-item summary { cursor: pointer; font-weight: 600; font-size: 15px; list-style: none; }
    .faq-item p { margin-top: 10px; font-size: 14px; color: ${theme.mutedColor}; }
    .cta-box {
      padding: 58px 28px; border-radius: 24px; text-align: center;
      background: radial-gradient(70% 80% at 50% 0%, ${theme.accentSecondary}2b, ${cardBg} 72%);
      border: 1px solid ${borderCol};
    }
    .cta-box .sub { margin: 0 auto; }
    footer { padding: 40px 0; border-top: 1px solid ${borderCol}; }
    .foot-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; }
    .foot-copy { font-size: 13px; color: ${theme.mutedColor}; margin-top: 4px; }
    .foot-mail { font-size: 13.5px; color: ${theme.accentColor}; text-decoration: none; }
    body {overflow-wrap:anywhere}
    .orbit {position:absolute;width:min(48vw,700px);right:-3%;color:${theme.accentSecondary};animation:spin 80s linear infinite}
    @keyframes spin {to{transform:rotate(360deg)}}
    @media(max-width:900px){.orbit{width:96vw;right:-35%;opacity:.18}}
    @media(prefers-reduced-motion:reduce){.orbit{animation:none}html{scroll-behavior:auto}}
    ${project.layout==="orbit"||project.layout==="editorial"?`
    @media(min-width:901px){
      .hero .hero-inner{text-align:left;max-width:1160px;padding-right:${project.layout==="orbit"?"42vw":"16vw"}}
      .hero .actions{justify-content:flex-start}
      .hero .sub{margin-left:0}
      .hero h1{font-size:clamp(48px,5.4vw,94px);text-wrap:balance}
    }`:""}
    ${project.layout==="editorial"?`.hero h1{font-family:Georgia,serif;font-weight:400;letter-spacing:-.055em}.hero .eyebrow{border-top:1px solid currentColor;padding-top:20px}.btn-1{border-radius:4px}`:""}
  </style>
</head>
<body>
  ${
    project.showNavbar
      ? `<header>
    <div class="wrap nav">
      <div class="brand">${siteName}</div>
      <nav class="nav-links">${navLinks}</nav>
      ${project.navCtaLabel ? `<a href="${escapeHtml(project.navCtaHref || "#cta")}" class="btn-1" style="padding: 8px 16px; font-size: 12.5px;">${escapeHtml(project.navCtaLabel)}</a>` : ""}
    </div>
  </header>`
      : ""
  }
  ${project.sections.map(renderSection).join("\n")}
</body>
</html>`;
}

export function generateBuilderTsx(project: BuilderProject): string {
  const safeName =
    project.siteName
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9]+/g, " ")
      .trim()
      .split(/\s+/)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join("") || "CustomSite";

  const html = generateBuilderHtml(project);
  return `"use client";

import React from "react";

/**
 * Generated by ScrollFlow Website Builder
 * Self-contained React component rendering your exact custom layout.
 */
export function Site${safeName}Page() {
  const siteHtml = ${JSON.stringify(html)};

  return (
    <iframe
      title={${JSON.stringify(project.siteName)}}
      srcDoc={siteHtml}
      style={{
        width: "100%",
        minHeight: "100vh",
        border: "none",
        display: "block",
      }}
    />
  );
}
`;
}

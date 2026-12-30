import {demoHtml} from "../lib/libraryDemos";
export type CatalogKind = "templates" | "components" | "shaders" | "sections" | "ui";

export interface CatalogItem {
  id: string;
  slug: string;
  kind: CatalogKind;
  title: string;
  category: string;
  description: string;
  tags: string[];
  featuredRank: number;
  popularity: number;
  createdAt: string;
  is3D?: boolean;
  isStarter?: boolean;
  isWalkIn?: boolean;
  isCinematic?: boolean;
  is3DBuilder?: boolean;
  githubUrl?: string;
  posterUrl?: string;
  videoUrl?: string;
  accent: [string, string, string];
  visualStyle:
    | "rotunda"
    | "editorial"
    | "hero-glow"
    | "kinetic"
    | "shader-glass"
    | "shader-solid"
    | "shader-smoke"
    | "shader-ascii"
    | "shader-paper"
    | "shader-light"
    | "shader-pixel"
    | "shader-particles"
    | "component-btn"
    | "component-nav"
    | "component-card"
    | "component-input"
    | "component-loader"
    | "section-footer"
    | "section-cta"
    | "section-grid"
    | "ui-dashboard"
    | "ui-finance"
    | "ui-health"
    | "ui-commerce"
    | "ui-media";
  prompt: string;
  sourceCode: string;
}

const R2_BASE = "https://pub-1e5b4001b36b47e28e6a2fb775966a79.r2.dev/previews";

function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function buildPrompt(item: {
  title: string;
  kind: CatalogKind;
  category: string;
  description: string;
  tags: string[];
}): string {
  const kindLabel =
    item.kind === "templates"
      ? "full scroll-driven website template"
      : item.kind === "components"
        ? "interactive UI component"
        : item.kind === "shaders"
          ? "real-time WebGL2 / Canvas GPU shader background"
          : item.kind === "sections"
            ? "modular page section band"
            : "production application UI screen";

  return `Build "${item.title}" — a ${kindLabel} (${item.category}).

CREATIVE DIRECTION
${item.description}

DESIGN & MOTION ARCHITECTURE
- Typography: Pair Bricolage Grotesque (800 display, tight -0.03em tracking) with Inter (body) and Space Mono (technical labels & tabular indices).
- Color System: Deep obsidian canvas (#07080a / #0b0d10) with crisp hairline borders (rgba(255,255,255,0.08)) and luminous cyan-tide highlights (#8bf3e6 -> #46b7ff -> #2e7dff), tuned to this piece's signature lighting.
- Choreography: Use smooth Lenis-style inertial scrolling, GPU-composited transforms (translate3d / scale / opacity), cubic-bezier(0.22, 1, 0.36, 1) eases, and staggered reveal timelines with zero layout shift.
- Responsive Craft: Fluid typography via clamp(), adaptive grid breakpoints (1 / 2 / 3 columns), and accessible reduced-motion fallbacks.

STACK & TAGS
${item.tags.join(", ")}

DELIVERABLE
Output a complete, production-ready Next.js App Router + TypeScript component with clean CSS tokens, real interactive states, and zero placeholder stubs.`;
}

function buildSourceCode(item: {
  title: string;
  slug: string;
  kind: CatalogKind;
  category: string;
  description: string;
}): string {
  const demo=demoHtml(item.slug)
  if(demo)return 'export default function LibraryDemo(){return <iframe title="'+item.title+'" sandbox="allow-scripts allow-forms" style={{width:"100%",height:"680px",border:0}} srcDoc={'+JSON.stringify(demo)+'}/>}'
  const componentName = item.title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join("") || "ScrollFlowBlock";

  return `"use client";

import React, { useEffect, useRef } from "react";

/**
 * ${item.title} — ScrollFlow ${item.category} (${item.kind})
 * ${item.description}
 */
export function ${componentName}() {
  const containerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      el.style.setProperty("--mx", \`\${((e.clientX - rect.left) / rect.width) * 100}%\`);
      el.style.setProperty("--my", \`\${((e.clientY - rect.top) / rect.height) * 100}%\`);
    };
    el.addEventListener("pointermove", onMove);
    return () => el.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <section
      ref={containerRef}
      style={{
        position: "relative",
        minHeight: "72vh",
        display: "grid",
        placeItems: "center",
        padding: "64px 24px",
        background:
          "radial-gradient(60% 60% at var(--mx, 50%) var(--my, 35%), rgba(70,183,255,0.22), #07080a 72%)",
        color: "#f3f5f8",
        borderRadius: 24,
        border: "1px solid rgba(255,255,255,0.09)",
        overflow: "hidden",
      }}
    >
      <div style={{ maxWidth: 680, textAlign: "center" }}>
        <p style={{ fontFamily: "Space Mono, monospace", fontSize: 11, letterSpacing: "0.22em", color: "#8bf3e6", textTransform: "uppercase" }}>
          ${item.category}
        </p>
        <h1 style={{ fontFamily: "Bricolage Grotesque, sans-serif", fontSize: "clamp(2.5rem, 6vw, 4.5rem)", fontWeight: 800, lineHeight: 0.95, letterSpacing: "-0.03em", margin: "14px 0" }}>
          ${item.title}
        </h1>
        <p style={{ color: "#9aa2ad", fontSize: 16, lineHeight: 1.65 }}>
          ${item.description}
        </p>
      </div>
    </section>
  );
}
`;
}

const PALETTES: [string, string, string][] = [
  ["#0e1b2e", "#46b7ff", "#8bf3e6"],
  ["#23130b", "#d97736", "#f5c28b"],
  ["#12131f", "#6b8afd", "#8bf3e6"],
  ["#0a1d1a", "#2dd4bf", "#8bf3e6"],
  ["#1d111a", "#ec6c9c", "#f5a97f"],
  ["#101824", "#38bdf8", "#a5f3fc"],
  ["#1c1912", "#eab308", "#fde68a"],
  ["#12151c", "#94a3b8", "#e2e8f0"],
];

function makeItem(
  idx: number,
  raw: {
    title: string;
    slug?: string;
    kind: CatalogKind;
    category: string;
    description: string;
    tags?: string[];
    is3D?: boolean;
    isStarter?: boolean;
    isWalkIn?: boolean;
    isCinematic?: boolean;
    is3DBuilder?: boolean;
    githubUrl?: string;
    poster?: string;
    video?: string;
    visualStyle: CatalogItem["visualStyle"];
  }
): CatalogItem {
  const slug = raw.slug ?? slugify(raw.title);
  const tags = raw.tags ?? [
    raw.category.toLowerCase(),
    raw.is3D ? "threejs" : "framer-motion",
    "nextjs",
    "scroll",
  ];
  const accent = PALETTES[idx % PALETTES.length];
  const resolvedPoster = raw.poster
    ? raw.poster.startsWith("/") || raw.poster.startsWith("http")
      ? raw.poster
      : `${R2_BASE}/${raw.poster}`
    : raw.kind === "templates"
      ? `${R2_BASE}/${slug}-poster.w828.webp`
      : undefined;
  const resolvedVideo = raw.video
    ? raw.video.startsWith("/") || raw.video.startsWith("http")
      ? raw.video
      : `${R2_BASE}/${raw.video}`
    : raw.kind === "templates" && !raw.isWalkIn && !raw.isCinematic && !raw.is3DBuilder
      ? `${R2_BASE}/${slug}.mp4`
      : undefined;

  return {
    id: `${raw.kind}-${slug}`,
    slug,
    kind: raw.kind,
    title: raw.title,
    category: raw.category,
    description: raw.description,
    tags,
    featuredRank: idx + 1,
    popularity: 980 - idx * 17 + ((idx * 37) % 90),
    createdAt: `2026-${String(12 - (idx % 9)).padStart(2, "0")}-${String(28 - (idx % 20)).padStart(2, "0")}`,
    is3D: raw.is3D,
    isStarter: raw.isStarter,
    isWalkIn: raw.isWalkIn,
    isCinematic: raw.isCinematic,
    is3DBuilder: raw.is3DBuilder,
    githubUrl: raw.githubUrl,
    posterUrl: resolvedPoster,
    videoUrl: resolvedVideo,
    accent,
    visualStyle: raw.visualStyle,
    prompt: buildPrompt({
      title: raw.title,
      kind: raw.kind,
      category: raw.category,
      description: raw.description,
      tags,
    }),
    sourceCode: buildSourceCode({
      title: raw.title,
      slug,
      kind: raw.kind,
      category: raw.category,
      description: raw.description,
    }),
  };
}

// ============================================================
// 66 Templates (30 Homepage + 11 Starter + 7 Walk-In + 10 Cinematic Scroll + 8 3D Builder)
// ============================================================

const RAW_TEMPLATES: Array<{
  title: string;
  slug: string;
  category: string;
  description: string;
  poster?: string;
  video?: string;
  is3D?: boolean;
  isStarter?: boolean;
  isWalkIn?: boolean;
  isCinematic?: boolean;
  is3DBuilder?: boolean;
  githubUrl?: string;
  tags?: string[];
}> = [
  {
    title: "The Rotunda",
    slug: "rotunda",
    category: "3D Website",
    description:
      "A monumental architectural rotunda navigated on the scroll — camera glides along travertine columns under volumetric light shafts as editorial typography locks into frame.",
    poster: "rotunda-poster.w828.webp",
    video: "rotunda.mp4",
    is3D: true,
    tags: ["3d", "threejs", "webgl", "scroll", "architecture"],
  },
  {
    title: "The Long Light",
    slug: "the-long-light",
    category: "3D Website",
    description:
      "Low-angle golden hour across an infinite horizon plane, sweeping through glass monoliths with real-time light scattering and pinned chapter captions.",
    poster: "the-long-light-poster.w828.webp",
    is3D: true,
    tags: ["3d", "threejs", "lighting", "cinematic", "lenis"],
  },
  {
    title: "MIRÉ",
    slug: "mire",
    category: "Hero Section",
    description:
      "Refractive optical distortion ripples across a fashion editorial hero as the cursor bends liquid glass over oversized condensed headlines.",
    poster: "mire-v2-poster.w828.webp",
    tags: ["hero", "webgl", "refraction", "editorial", "cursor"],
  },
  {
    title: "Sprig",
    slug: "sprig",
    category: "3D Website",
    description:
      "Botanical 3D product storytelling where suspended glass vessels orbit and unpack ingredient notes smoothly along a scroll timeline.",
    poster: "sprig-poster.w828.webp",
    is3D: true,
    tags: ["3d", "threejs", "ecommerce", "product", "scroll"],
  },
  {
    title: "Odaline",
    slug: "odaline",
    category: "Hero Section",
    description:
      "Sculptural luxury hero pairing slow undulating wave geometry with crisp hairline navigation and a choreographed wordmark reveal.",
    poster: "odaline-poster.w828.webp",
    tags: ["hero", "motion", "luxury", "gsap", "minimal"],
  },
  {
    title: "House",
    slug: "house",
    category: "Hero Section",
    description:
      "Architectural studio opener with full-bleed filmic framing, split-grid project indices, and silent hover curtains.",
    tags: ["hero", "architecture", "portfolio", "editorial"],
  },
  {
    title: "Rann Mahal",
    slug: "rann-mahal",
    category: "Landing Page",
    description:
      "Desert palace hospitality landing page featuring atmospheric twilight gradients, parallax courtyard photography, and tactile reservation drawers.",
    video: "rann-mahal-hq.mp4",
    tags: ["landing", "hospitality", "parallax", "editorial"],
  },
  {
    title: "Vesper",
    slug: "vesper",
    category: "3D Website",
    description:
      "Dusk-lit 3D hardware showcase with rotating anodized titanium forms, exploded spec callouts, and scrubbed WebGL depth of field.",
    is3D: true,
    tags: ["3d", "hardware", "threejs", "scroll-scrub"],
  },
  {
    title: "Ora",
    slug: "ora",
    category: "Landing Page",
    description:
      "Calm bio-wellness landing page with breathing ambient halos, smooth card elevation choreography, and rhythmic metric counters.",
    video: "ora-v2.mp4",
    tags: ["landing", "wellness", "framer-motion", "clean"],
  },
  {
    title: "Dipt",
    slug: "dipt",
    category: "Landing Page",
    description:
      "High-contrast creative studio site built around split-screen diptych transitions and kinetic masked type.",
    tags: ["landing", "agency", "split-screen", "gsap"],
  },
  {
    title: "HISSY",
    slug: "hissy",
    category: "3D Website",
    description:
      "Playful high-energy 3D character and typography playground reacting to pointer velocity with spring physics.",
    is3D: true,
    tags: ["3d", "interactive", "spring", "bold"],
  },
  {
    title: "aglow",
    slug: "aglow",
    category: "3D Website",
    description:
      "Luminous subsurface-scattered glass orbs drifting through dark studio space with interactive specular rim lighting.",
    is3D: true,
    tags: ["3d", "shaders", "glass", "webgl"],
  },
  {
    title: "TOURAGE",
    slug: "tourage",
    category: "Landing Page",
    description:
      "Editorial travel and expedition showcase featuring horizontal timeline rails, map coordinates, and full-bleed chapter reveals.",
    tags: ["landing", "travel", "horizontal-scroll", "storytelling"],
  },
  {
    title: "Grana",
    slug: "grana",
    category: "Landing Page",
    description:
      "Artisanal food & grain brand storefront with warm film grain, tactile packaging zoom, and smooth sticky ingredient storytelling.",
    tags: ["landing", "ecommerce", "brand", "editorial"],
  },
  {
    title: "LAST TRAIN",
    slug: "last-train",
    category: "Landing Page",
    description:
      "Nocturnal audio & film label site with horizontal track reels, monochrome grain overlays, and kinetic marquee credits.",
    tags: ["landing", "music", "cinema", "dark"],
  },
  {
    title: "HOLLER",
    slug: "holler",
    category: "Landing Page",
    description:
      "Bold typographic campaign site combining brutalist scale shifts with butter-smooth Lenis scroll inertia.",
    tags: ["landing", "typography", "bold", "lenis"],
  },
  {
    title: "WINDROSE",
    slug: "windrose",
    category: "Landing Page",
    description:
      "Maritime navigation and outdoor gear page anchored by a live rotating compass reticle and wind-vector motion lines.",
    tags: ["landing", "outdoor", "svg-motion", "interactive"],
  },
  {
    title: "Somata",
    slug: "somata",
    category: "Hero Section",
    description:
      "Organic soft-body fluid gradient hero for design-forward biotech and sensory products.",
    tags: ["hero", "shader", "fluid", "biotech"],
  },
  {
    title: "Splash",
    slug: "splash",
    category: "Landing Page",
    description:
      "Beverage and lifestyle launch site with crisp liquid-surface ripples, sticky product cans, and vibrant flavor theme switching.",
    tags: ["landing", "ecommerce", "liquid", "scroll"],
  },
  {
    title: "HI-FIRE",
    slug: "hi-fire",
    category: "Landing Page",
    description:
      "Thermal-inspired audio gear showcase with glowing ember shaders, acoustic waveform visualizers, and precision spec grids.",
    tags: ["landing", "audio", "shader", "hardware"],
  },
  {
    title: "SHIZUKU",
    slug: "shizuku",
    category: "Landing Page",
    description:
      "Quiet Japanese craft and ceramics storefront built on serene vertical rhythm, soft mist fades, and generous negative space.",
    tags: ["landing", "minimal", "ecommerce", "zen"],
  },
  {
    title: "COLDFRONT",
    slug: "coldfront",
    category: "Landing Page",
    description:
      "Alpine performance outerwear landing page with frosted glass cards, wind-chill telemetry tickers, and crisp glacial motion.",
    tags: ["landing", "ecommerce", "glassmorphism", "winter"],
  },
  {
    title: "Coffee",
    slug: "coffee",
    category: "Hero Section",
    description:
      "Specialty roastery hero with roasted-amber atmospheric haze, tactile origin badges, and smooth scroll-linked cup elevation.",
    tags: ["hero", "roastery", "warm", "brand"],
  },
  {
    title: "Synapse",
    slug: "synapse",
    category: "3D Website",
    description:
      "Neural-lattice 3D AI infrastructure experience with glowing synaptic pathways that pulse and route data packets on scroll.",
    is3D: true,
    tags: ["3d", "ai", "threejs", "particles"],
  },
  {
    title: "Ondine",
    slug: "ondine",
    category: "Landing Page",
    description:
      "Coastal fragrance and skincare showcase with water-caustic surface projections and refined serif/sans hierarchy.",
    tags: ["landing", "beauty", "caustics", "editorial"],
  },
  {
    title: "DYENN",
    slug: "dyenn",
    category: "Landing Page",
    description:
      "Contemporary fashion lookbook with smooth infinite runway strips, interactive color-dye swatches, and pinned editorial notes.",
    tags: ["landing", "fashion", "portfolio", "lookbook"],
  },
  {
    title: "GLAZIER",
    slug: "glazier",
    category: "Hero Section",
    description:
      "Architectural glass facade hero with real-time chromatic prism refraction bands responding to scroll velocity.",
    tags: ["hero", "glass", "refraction", "prism"],
  },
  {
    title: "OSCILLA",
    slug: "oscilla",
    category: "Hero Section",
    description:
      "Synthesizer and sound-design hero featuring live harmonic sine waves that modulate smoothly under cursor input.",
    tags: ["hero", "audio", "canvas", "waveform"],
  },
  {
    title: "CONCAVE",
    slug: "concave",
    category: "Hero Section",
    description:
      "Curved gallery wall perspective hero where showcase cards bend softly across a 3D cylindrical plane.",
    tags: ["hero", "portfolio", "3d-css", "gallery"],
  },
  {
    title: "envoi.",
    slug: "envoi",
    category: "Landing Page",
    description:
      "Editorial courier and luxury fulfillment landing page combining tactile parcel choreography with serene French typographic poise.",
    tags: ["landing", "logistics", "editorial", "motion"],
  },
  // All 11 Starter / Free templates from /free
  {
    title: "Étale",
    slug: "etale",
    category: "3D Website",
    description:
      "A perfume told as one scroll-driven three.js film: an ivory scallop opens on caustic water to reveal a crystal-sphere flacon, the camera swings to a dusk horizon and dives with it through the surface, and a frosted glass product card ends the story.",
    poster: "etale-poster.w828.webp",
    is3D: true,
    isStarter: true,
    tags: ["3d", "threejs", "webgl", "perfume", "scroll-film"],
  },
  {
    title: "Heliotrope",
    slug: "heliotrope",
    category: "Hero Section",
    description:
      "A solar-grid forecasting hero built around a real marble-bust scan printed live as a two-tone dither in raw WebGL2. The head turns to follow your cursor or tracks the sun on its own, the cursor leaves a wake of fizzing grain and lime sparks, and specimen labels ride points on the sculpture.",
    poster: "heliotrope-poster.w828.webp",
    isStarter: true,
    tags: ["hero", "webgl2", "dither", "interactive", "solar"],
  },
  {
    title: "saanjh",
    slug: "saanjh",
    category: "Hero Section",
    description:
      "A living dusk hero on Lake Pichola: UDAIPUR rises from behind a marble lake palace, the water ripples under the cursor and mirrors the palace and a passing boat, bougainvillea bracts drift down, and a click floats a diya or sends pigeons round the domes.",
    poster: "saanjh-poster.w828.webp",
    isStarter: true,
    tags: ["hero", "water-ripple", "canvas", "interactive", "editorial"],
  },
  {
    title: "Otis",
    slug: "otis",
    category: "Portfolio",
    description:
      "A character designer's portfolio hero where you grab his cartoon face and pull it like taffy — it stretches into a tube, wobbles back, pulls a new expression, and flushes red as his patience bar runs out.",
    poster: "otis-poster.w828.webp",
    isStarter: true,
    tags: ["portfolio", "physics", "canvas", "interactive", "playful"],
  },
  {
    title: "SELENE",
    slug: "selene",
    category: "Landing Page",
    description:
      "A lunar expedition site where the dust clears onto the Moon and the Earth rises over the horizon — six parallax layers, a trajectory that inks itself to 384,400 km, and a mission reel that slides past on the scroll.",
    poster: "selene-poster.w828.webp",
    isStarter: true,
    tags: ["landing", "parallax", "space", "svg-draw", "scroll"],
  },
  {
    title: "NAÏADE",
    slug: "naiade",
    category: "Ecommerce",
    description:
      "A fine-jewellery storefront told as one camera move on the scrollbar — from a woman by a night pool into macros of the earring, pendant and ring, each landing with its own product card, then a fast rewind.",
    poster: "naiade-poster.w828.webp",
    isStarter: true,
    tags: ["ecommerce", "jewellery", "scroll-camera", "luxury"],
  },
  {
    title: "Glacier",
    slug: "glacier",
    category: "Hero Section",
    description:
      "Slow, monumental motion — built for brands that move deliberately and want to look unshakeable.",
    poster: "glacier-poster.w828.webp",
    isStarter: true,
    tags: ["hero", "monumental", "minimal", "slow-motion"],
  },
  {
    title: "Fluxora",
    slug: "fluxora",
    category: "Landing Page",
    description:
      "Amber light raking across a visor, a headline that breaks to italic serif on the word doing the work, and the proof stacked underneath it — an agency page arguing for people over machines.",
    poster: "fluxora-poster.w828.webp",
    isStarter: true,
    tags: ["landing", "agency", "serif", "editorial"],
  },
  {
    title: "Visor",
    slug: "visor",
    category: "Hero Section",
    description:
      "The rare light one: a headset shot held in a rounded 16:9 frame with FUTURE VISION set enormous around the wearer's head, and three cards fanned at opposing angles beneath it.",
    poster: "visor-hq-poster.w828.webp",
    isStarter: true,
    tags: ["hero", "light-mode", "spatial", "cards"],
  },
  {
    title: "Monsoon",
    slug: "monsoon",
    category: "Background",
    description:
      "Motion builds like weather rolling in — a hero for brands with something big about to happen.",
    isStarter: true,
    tags: ["background", "hero", "atmospheric", "shader"],
  },
  {
    title: "Aurora",
    slug: "aurora",
    category: "Background",
    description:
      "A luminous aurora breathes across the screen as your headline settles into place — built to make the first five seconds unforgettable.",
    isStarter: true,
    tags: ["background", "aurora", "webgl", "luminous"],
  },
  // 6 Open-Source Walk-In Skill Templates (MIT — Motionsites-AI/walk-in-skill)
  {
    title: "Bakery Tour",
    slug: "bakery-tour",
    category: "Walk-In",
    description:
      "Walk through a Paris bakery. Flip the light and oven switches, follow the minimap and fill a croissant box — full MIT open-source walk-in prompt.",
    poster: "/walk-in/bakery-tour.webp",
    is3D: true,
    isWalkIn: true,
    githubUrl: "https://github.com/Motionsites-AI/bakery-tour",
    tags: ["walk-in", "scroll-scrub", "interactive", "minimap", "open-source"],
  },
  {
    title: "Gym Flythrough",
    slug: "gym-flythrough",
    category: "Walk-In",
    description:
      "Scrolling flies a camera down a dark copper gym floor, past showcase cards and up to an overhead view of the whole space — full MIT walk-in prompt.",
    poster: "/walk-in/gym-flythrough.webp",
    is3D: true,
    isWalkIn: true,
    githubUrl: "https://github.com/Motionsites-AI/gym-flythrough",
    tags: ["walk-in", "flythrough", "scroll-video", "open-source"],
  },
  {
    title: "Ghost Gallery",
    slug: "ghost-gallery",
    category: "Walk-In",
    description:
      "Walk a curved, candle-lit Three.js hall of ghost paintings by scroll or drag. Open a print, pick its options and add it to the bag.",
    poster: "/walk-in/ghost-gallery.webp",
    is3D: true,
    isWalkIn: true,
    githubUrl: "https://github.com/Motionsites-AI/ghost-gallery",
    tags: ["walk-in", "threejs", "gallery", "3d-room", "open-source"],
  },
  {
    title: "Chaverse Tea House",
    slug: "chaverse-tea-house",
    category: "Walk-In",
    description:
      "A short film walks down a lantern-lit lane into a Japanese tea house, then six teas switch with an ink-brush sweep and falling petals.",
    poster: "/walk-in/chaverse-tea-house.webp",
    is3D: true,
    isWalkIn: true,
    githubUrl: "https://github.com/Motionsites-AI/chaverse-tea-house",
    tags: ["walk-in", "tea-house", "ink-brush", "product-slider", "open-source"],
  },
  {
    title: "Barbershop Walk-In",
    slug: "barbershop-walk-in",
    category: "Walk-In",
    description:
      "Scrolling walks you from the night street, through the brass doors and down the aisle to the barber's chair, then slides into a full landing page.",
    poster: "/walk-in/barbershop-walk-in.webp",
    is3D: true,
    isWalkIn: true,
    githubUrl: "https://github.com/Motionsites-AI/barbershop-walk-in",
    tags: ["walk-in", "scroll-scrub", "local-business", "open-source"],
  },
  {
    title: "Alpine Tower Ride",
    slug: "alpine-tower-ride",
    category: "Walk-In",
    description:
      "Scrolling rides the elevator of a glass-and-timber alpine tower from the lobby to the penthouse and rooftop pool with floor counters and labels.",
    poster: "/walk-in/alpine-tower-ride.webp",
    is3D: true,
    isWalkIn: true,
    githubUrl: "https://github.com/Motionsites-AI/alpine-tower-ride",
    tags: ["walk-in", "elevator", "architecture", "real-estate", "open-source"],
  },
  // 10 Open-Source Cinematic Scroll Templates (MIT — Motionsites-AI/cinematic-scroll)
  {
    title: "Emberbun",
    slug: "burger-stack",
    category: "Cinematic Scroll",
    description:
      "A burger floats apart into labelled layers, closes again and joins the whole menu — full MIT cinematic scroll prompt.",
    poster: "/cinematic-scroll/burger-stack.webp",
    is3D: true,
    isCinematic: true,
    githubUrl: "https://github.com/Motionsites-AI/cinematic-scroll",
    tags: ["cinematic-scroll", "exploded-view", "food", "scroll-scrub", "open-source"],
  },
  {
    title: "Ambrel",
    slug: "energy-fibres",
    category: "Cinematic Scroll",
    description:
      "Strands of light change shape scene after scene and end in a dashboard. All code, no film — full MIT cinematic scroll prompt.",
    poster: "/cinematic-scroll/energy-fibres.webp",
    is3D: true,
    isCinematic: true,
    githubUrl: "https://github.com/Motionsites-AI/cinematic-scroll",
    tags: ["cinematic-scroll", "pure-code", "saas", "dashboard", "open-source"],
  },
  {
    title: "Coffee Spiral",
    slug: "coffee-spiral-scroll",
    category: "Cinematic Scroll",
    description:
      "The camera dives into a spinning espresso and comes out at the coffee bags — full MIT cinematic scroll prompt.",
    poster: "/cinematic-scroll/coffee-spiral-scroll.webp",
    is3D: true,
    isCinematic: true,
    githubUrl: "https://github.com/Motionsites-AI/cinematic-scroll",
    tags: ["cinematic-scroll", "macro", "ecommerce", "coffee", "open-source"],
  },
  {
    title: "Stone Mill Matcha",
    slug: "stone-mill-matcha",
    category: "Cinematic Scroll",
    description:
      "A stone mill grinds the tea, it pours down the page, and you land in the shop — full MIT cinematic scroll prompt.",
    poster: "/cinematic-scroll/stone-mill-matcha.webp",
    is3D: true,
    isCinematic: true,
    githubUrl: "https://github.com/Motionsites-AI/cinematic-scroll",
    tags: ["cinematic-scroll", "artisanal", "tea", "storefront", "open-source"],
  },
  {
    title: "Knitwear",
    slug: "knitwear",
    category: "Cinematic Scroll",
    description:
      "A ball of red yarn rolls across a world of wool that turns out to be a jumper — full MIT cinematic scroll prompt.",
    poster: "/cinematic-scroll/knitwear.webp",
    is3D: true,
    isCinematic: true,
    githubUrl: "https://github.com/Motionsites-AI/cinematic-scroll",
    tags: ["cinematic-scroll", "fashion", "apparel", "texture", "open-source"],
  },
  {
    title: "Stride",
    slug: "protein-bars",
    category: "Cinematic Scroll",
    description:
      "One 3D bar turns, travels down the page and lands in the shop — full MIT cinematic scroll prompt.",
    poster: "/cinematic-scroll/protein-bars.webp",
    is3D: true,
    isCinematic: true,
    githubUrl: "https://github.com/Motionsites-AI/cinematic-scroll",
    tags: ["cinematic-scroll", "3d-product", "cpg", "ecommerce", "open-source"],
  },
  {
    title: "Haulpoint",
    slug: "freight-services-hero",
    category: "Cinematic Scroll",
    description:
      "A container is lifted onto a truck, then the services slide past — full MIT cinematic scroll prompt.",
    poster: "/cinematic-scroll/freight-services-hero.webp",
    is3D: true,
    isCinematic: true,
    githubUrl: "https://github.com/Motionsites-AI/cinematic-scroll",
    tags: ["cinematic-scroll", "logistics", "b2b", "hero", "open-source"],
  },
  {
    title: "Novu",
    slug: "fox-couture",
    category: "Cinematic Scroll",
    description:
      "A fox in a varsity jacket walks like a model while the camera moves around it — full MIT cinematic scroll prompt.",
    poster: "/cinematic-scroll/fox-couture.webp",
    is3D: true,
    isCinematic: true,
    githubUrl: "https://github.com/Motionsites-AI/cinematic-scroll",
    tags: ["cinematic-scroll", "streetwear", "orbital", "campaign", "open-source"],
  },
  {
    title: "Mossline",
    slug: "moss-island",
    category: "Cinematic Scroll",
    description:
      "Fly over a floating moss island and land where the information is — full MIT cinematic scroll prompt.",
    poster: "/cinematic-scroll/moss-island.webp",
    is3D: true,
    isCinematic: true,
    githubUrl: "https://github.com/Motionsites-AI/cinematic-scroll",
    tags: ["cinematic-scroll", "aerial", "nature", "travel", "open-source"],
  },
  {
    title: "Renaissance Film",
    slug: "renaissance-film",
    category: "Cinematic Scroll",
    description:
      "One long pull back: every picture turns out to be inside a bigger one — full MIT cinematic scroll prompt.",
    poster: "/cinematic-scroll/renaissance-film.webp",
    is3D: true,
    isCinematic: true,
    githubUrl: "https://github.com/Motionsites-AI/cinematic-scroll",
    tags: ["cinematic-scroll", "gallery", "pull-back", "film", "open-source"],
  },
  // 7th Walk-In Skill Template (MIT — Motionsites-AI/climbing-gym)
  {
    title: "Climbing Gym",
    slug: "climbing-gym",
    category: "Walk-In",
    description:
      "An interactive 3D walk through a climbing gym: live light and hold switches, walk-in camera, minimap and a day pass.",
    poster: "/walk-in/climbing-gym.jpg",
    is3D: true,
    isWalkIn: true,
    githubUrl: "https://github.com/Motionsites-AI/climbing-gym",
    tags: ["walk-in", "threejs", "interactive", "minimap", "gym", "open-source"],
  },
  // 8 Open-Source 3D Website Builder Templates (MIT — Motionsites-AI/3d-website-builder)
  {
    title: "Big Wave Rider",
    slug: "big-wave-rider",
    category: "3D Builder",
    description:
      "A jet ski over giant waves in a live ocean. Press Play and ride it yourself — full Three.js scene in one HTML file.",
    poster: "/3d-builder/big-wave-rider.webp",
    is3D: true,
    is3DBuilder: true,
    githubUrl: "https://github.com/Motionsites-AI/big-wave-rider",
    tags: ["3d-builder", "threejs", "ocean", "playable", "open-source"],
  },
  {
    title: "Hot Sauce",
    slug: "hot-sauce",
    category: "3D Builder",
    description:
      "One glass bottle stays in the middle while the page scrolls behind it, bending giant type through the sauce.",
    poster: "/3d-builder/hot-sauce.webp",
    is3D: true,
    is3DBuilder: true,
    githubUrl: "https://github.com/Motionsites-AI/hot-sauce",
    tags: ["3d-builder", "threejs", "glass", "refraction", "food", "open-source"],
  },
  {
    title: "Auvane Hearing Aids",
    slug: "auvane-hearing-aids",
    category: "3D Builder",
    description:
      "A pearl case opens and scrolling takes a pair of hearing aids apart, down to a glowing core — modelled in code.",
    poster: "/3d-builder/auvane-hearing-aids.webp",
    is3D: true,
    is3DBuilder: true,
    githubUrl: "https://github.com/Motionsites-AI/auvane-hearing-aids",
    tags: ["3d-builder", "threejs", "hardware", "exploded-view", "open-source"],
  },
  {
    title: "Blood Lab",
    slug: "blood-lab",
    category: "3D Builder",
    description:
      "Red blood cells stream past and bump into each other, then the scene shrinks cleanly into a full landing page.",
    poster: "/3d-builder/blood-lab.webp",
    is3D: true,
    is3DBuilder: true,
    githubUrl: "https://github.com/Motionsites-AI/blood-lab",
    tags: ["3d-builder", "threejs", "biotech", "particles", "open-source"],
  },
  {
    title: "VHS Archive",
    slug: "vhs-archive",
    category: "3D Builder",
    description:
      "Drag through a curved shelf of worn VHS tapes and open one for its story. Pure CSS 3D — zero library needed.",
    poster: "/3d-builder/vhs-archive.webp",
    is3D: true,
    is3DBuilder: true,
    githubUrl: "https://github.com/Motionsites-AI/vhs-archive",
    tags: ["3d-builder", "css-3d", "archive", "retro", "open-source"],
  },
  {
    title: "Feather Atlas",
    slug: "feather-atlas",
    category: "3D Builder",
    description:
      "Turn and zoom a detailed 3D hoopoe and kingfisher, with interactive species field notes beside them.",
    poster: "/3d-builder/feather-atlas.webp",
    is3D: true,
    is3DBuilder: true,
    githubUrl: "https://github.com/Motionsites-AI/feather-atlas",
    tags: ["3d-builder", "threejs", "interactive", "specimen", "open-source"],
  },
  {
    title: "Glass Ornaments",
    slug: "glass-ornaments",
    category: "3D Builder",
    description:
      "A glass tree in falling snow, then three ornaments tumble in one by one, each with a basket and order form.",
    poster: "/3d-builder/glass-ornaments.webp",
    is3D: true,
    is3DBuilder: true,
    githubUrl: "https://github.com/Motionsites-AI/glass-ornaments",
    tags: ["3d-builder", "threejs", "ecommerce", "glass", "open-source"],
  },
  {
    title: "Future Fashion",
    slug: "future-fashion",
    category: "3D Builder",
    description:
      "A translucent blue glass figure turns toward the cursor while the headline slides past above the clouds.",
    poster: "/3d-builder/future-fashion.webp",
    is3D: true,
    is3DBuilder: true,
    githubUrl: "https://github.com/Motionsites-AI/future-fashion",
    tags: ["3d-builder", "threejs", "fashion", "cursor", "open-source"],
  },
];

export const TEMPLATES: CatalogItem[] = RAW_TEMPLATES.map((t, i) =>
  makeItem(i, {
    ...t,
    kind: "templates",
    visualStyle: t.is3D
      ? "rotunda"
      : t.category === "Hero Section" || t.category === "Background"
        ? "hero-glow"
        : i % 2 === 0
          ? "editorial"
          : "kinetic",
  })
);

// ============================================================
// 33 Components (All 30 Homepage Components + 3D/Text/Background extras)
// ============================================================

const RAW_COMPONENTS: Array<{
  title: string;
  category: string;
  description: string;
}> = [
  { title: "Mordant", category: "Navigation", description: "Magnetic floating dock navbar with active pill spring interpolation and hairline glass blur." },
  { title: "Vase", category: "Button", description: "Liquid-fill tactile pill button with directional entry ripple and micro-spring detent." },
  { title: "Palimpsest", category: "Card", description: "Layered depth card that unveils specular foil typography and staggered metadata on pointer tilt." },
  { title: "Fare", category: "Button", description: "Split-flap ticket CTA button whose label rolls vertically across an aperture on hover." },
  { title: "Duster", category: "Button", description: "Particle-sweep shimmer button dispersing fine luminous dust along the cursor path." },
  { title: "Larder", category: "Navigation", description: "Expandable editorial mega-menu drawer with live preview thumbnails and keyboard navigation." },
  { title: "Seek", category: "Input", description: "Command-palette search bar with animated gradient focus ring and instant fuzzy preview pills." },
  { title: "Tally", category: "Input", description: "Precision stepper & numeric counter input with rolling odometer digits and haptic clamp." },
  { title: "Origin", category: "Input", description: "Floating-label minimalist input field with animated underline beam and inline validation states." },
  { title: "Tack", category: "Button", description: "Magnetic cursor-attracted pill button with elastic snap-back and crisp icon slide." },
  { title: "Siphon", category: "Navigation", description: "Vertical scroll-progress rail with active chapter magnetic notches and jump tooltips." },
  { title: "Atrium", category: "Navigation", description: "Full-screen curtain menu with staggered large display links and background preview swap." },
  { title: "Pouch", category: "Card", description: "Expandable accordion showcase card that smoothly unzips nested preview media." },
  { title: "Crumb", category: "Card", description: "Compact spotlight bento card with radial cursor illumination and conic hover border." },
  { title: "Leaf", category: "Button", description: "Organic curved pill CTA with soft breathing glow and dual-layer icon swap." },
  { title: "Leeway", category: "Navigation", description: "Auto-hiding scroll header that condenses into a centered pill capsule on scroll down." },
  { title: "Shred", category: "Button", description: "Kinetic sliced-text button that shears and reassembles letters cleanly on pointer enter." },
  { title: "Cosign", category: "Input", description: "OTP / verification code input with spring-animated active cell highlight and paste support." },
  { title: "Sateen", category: "Loader", description: "Silky continuous ribbon preloader with percentage counter and smooth curtain exit." },
  { title: "Barchan", category: "Button", description: "Sculpted dark chrome button with sweeping metallic sheen and subtle inner bevel." },
  { title: "Sip", category: "Card", description: "Frosted glass product card with 3D perspective tilt and floating quick-action bar." },
  { title: "Dapple", category: "Card", description: "Dappled light-mask media card that shifts shadow caustics as you glide across it." },
  { title: "Decant", category: "Button", description: "Two-stage confirm button that fills progressively before triggering an action." },
  { title: "Sling", category: "Input", description: "Interactive range slider with inertia-weighted floating value bubble and tick marks." },
  { title: "Nectar", category: "Navigation", description: "Segmented pill tab switcher with fluid shared-layout indicator and glow trail." },
  { title: "Seaglass", category: "Button", description: "Translucent refractive glass button engineered to sit legibly over bright video backgrounds." },
  { title: "Filet", category: "Card", description: "Hairline architectural grid card with animated corner crosshairs on hover." },
  { title: "Placket", category: "Button", description: "Minimal mono-labeled button with expanding arrow rail and tactile press compression." },
  { title: "Mise", category: "Card", description: "Stacked deck card switcher with drag-to-dismiss spring physics and index indicator." },
  { title: "Posy", category: "Card", description: "Hover-blooming gallery tile that fans three companion thumbnails outward from center." },
  { title: "Orbital Globe", category: "3D", description: "Interactive WebGL dotted globe with cursor spin inertia and pulsing city coordinates." },
  { title: "Kinetic Split", category: "Text", description: "Scroll-linked line and character mask reveal tuned for editorial hero headlines." },
  { title: "Aurora Mesh", category: "Background", description: "Lightweight GPU mesh gradient layer with calm ambient drift for dark hero sections." },
];

export const COMPONENTS: CatalogItem[] = RAW_COMPONENTS.map((c, i) =>
  makeItem(i, {
    ...c,
    kind: "components",
    is3D: c.category === "3D",
    tags: [c.category.toLowerCase(), "component", "react", "motion", "interactive"],
    visualStyle:
      c.category === "Button"
        ? "component-btn"
        : c.category === "Navigation"
          ? "component-nav"
          : c.category === "Input"
            ? "component-input"
            : c.category === "Loader"
              ? "component-loader"
              : "component-card",
  })
);

// ============================================================
// 30 Shaders (All 30 Homepage Shaders with live procedural canvas modes)
// ============================================================

const RAW_SHADERS: Array<{
  title: string;
  slug: string;
  category: string;
  description: string;
  poster?: string;
  tags: string[];
}> = [
  { title: "Glass Drops", slug: "lens-drops", category: "Glass", description: "Drops of clear glass meeting and parting over soft colour.", tags: ["liquid glass", "refraction", "lens", "glass", "drops", "merge"] },
  { title: "Flat Tide", slug: "flat-tide", category: "Solid", description: "Layered planar waves oscillating in clean graphic bands across deep cobalt and foam.", tags: ["solid", "waves", "graphic", "minimal", "glsl"] },
  { title: "Nebula Band", slug: "nebula-band", category: "Smoke", description: "Volumetric silk smoke ribbon curling softly across a dark void with cyan rim light.", tags: ["smoke", "nebula", "fluid", "volumetric", "dark"] },
  { title: "Block Swell", slug: "iso-swell", category: "Solid", description: "Isometric architectural blocks undulating in a calm harmonic ocean swell.", poster: "iso-swell.w828.webp", tags: ["isometric", "blocks", "solid", "geometric", "wave"] },
  { title: "ASCII Torus", slug: "ascii-torus", category: "ASCII", description: "Real-time raymarched torus shaded live with crisp monospace ASCII luminance glyphs.", poster: "ascii-torus.w828.webp", tags: ["ascii", "raymarching", "torus", "mono", "retro"] },
  { title: "Paper Canyon", slug: "papercut-canyon", category: "Paper", description: "Topographic layered paper-cut contours casting soft ambient occlusion shadows.", poster: "papercut-canyon.w828.webp", tags: ["paper", "contours", "topographic", "depth", "layered"] },
  { title: "First Light", slug: "rays-horizon", category: "Light", description: "Warm dawn rays slicing across an obsidian horizon with atmospheric bloom.", poster: "rays-horizon.w828.webp", tags: ["light", "horizon", "volumetric", "rays", "dawn"] },
  { title: "Pixel Current", slug: "pixel-blast", category: "Pixel", description: "Dithered pixel currents rippling outward along a fluid vector field.", poster: "pixel-blast.w828.webp", tags: ["pixel", "dither", "flow", "retro", "webgl"] },
  { title: "Particle Galaxy", slug: "dots-galaxy", category: "Particles", description: "Thousands of luminous orbital particles spiraling smoothly in depth-sorted 3D space.", poster: "dots-galaxy.w828.webp", tags: ["particles", "galaxy", "orbital", "stars", "3d"] },
  { title: "Type Well", slug: "glyph-well", category: "ASCII", description: "Monospace typographic glyphs pulled into a swirling gravitational vortex.", poster: "glyph-well.w828.webp", tags: ["ascii", "typography", "vortex", "glyphs"] },
  { title: "Glass Bars", slug: "lens-bars", category: "Glass", description: "Fluted vertical glass reeds refracting chromatic gradients with silky parallax.", poster: "lens-bars.w828.webp", tags: ["glass", "fluted", "refraction", "bars"] },
  { title: "Op Check", slug: "solid-checker", category: "Solid", description: "Optical-art warped checkerboard bending smoothly across a hidden sphere.", poster: "solid-checker.w828.webp", tags: ["solid", "op-art", "checker", "distortion"] },
  { title: "Two Smokes", slug: "smoke-duel", category: "Smoke", description: "Warm amber and cool cyan smoke plumes colliding and diffusing in slow motion.", poster: "smoke-duel.w828.webp", tags: ["smoke", "dual-tone", "fluid", "amber", "cyan"] },
  { title: "Endless Stair", slug: "iso-spiral", category: "Solid", description: "Hypnotic isometric spiral staircase rotating through moody studio rim light.", poster: "iso-spiral.w828.webp", tags: ["solid", "isometric", "spiral", "architecture"] },
  { title: "ASCII Knot", slug: "ascii-knot", category: "ASCII", description: "Trefoil 3D knot rendered in live animated character density shading.", poster: "ascii-knot.w828.webp", tags: ["ascii", "knot", "3d", "monospace"] },
  { title: "Paper Rosette", slug: "papercut-rosette", category: "Paper", description: "Radial origami paper petals unfolding with soft diffused gallery lighting.", poster: "papercut-rosette.w828.webp", tags: ["paper", "rosette", "radial", "craft"] },
  { title: "Nova", slug: "rays-nova", category: "Light", description: "Radiant stellar flare expanding soft prismatic coronas from center.", poster: "rays-nova.w828.webp", tags: ["light", "nova", "glow", "prismatic"] },
  { title: "Pixel Dissolve", slug: "pixel-dissolve", category: "Pixel", description: "Ordered Bayer-matrix pixel waves dissolving between luminous gradient bands.", poster: "pixel-dissolve.w828.webp", tags: ["pixel", "bayer", "dissolve", "dither"] },
  { title: "Dotted Ribbon", slug: "dots-ribbon", category: "Particles", description: "Twisting 3D particle ribbon weaving across the viewport like silk telemetry.", poster: "dots-ribbon.w828.webp", tags: ["particles", "ribbon", "wave", "dots"] },
  { title: "Sonar Type", slug: "glyph-sonar", category: "ASCII", description: "Concentric sonar rings lighting up a matrix of technical characters.", poster: "glyph-sonar.w828.webp", tags: ["ascii", "sonar", "radar", "matrix"] },
  { title: "Glass Tiles", slug: "lens-tiles", category: "Glass", description: "Architectural glass-block wall distorting ambient color fields behind it.", poster: "lens-tiles.w828.webp", tags: ["glass", "tiles", "architecture", "refraction"] },
  { title: "Flower Power", slug: "solid-bloom", category: "Solid", description: "Bold geometric botanical symmetry pulsing in crisp high-contrast palettes.", poster: "solid-bloom.w828.webp", tags: ["solid", "bloom", "symmetry", "graphic"] },
  { title: "Smoke Ring", slug: "smoke-ring", category: "Smoke", description: "Luminous toroidal smoke ring expanding and dissipating through turbulent curls.", poster: "smoke-ring.w828.webp", tags: ["smoke", "torus", "vortex", "ambient"] },
  { title: "Voxel Valley", slug: "iso-terrain", category: "Solid", description: "Procedural isometric voxel terrain rolling endlessly under twilight haze.", poster: "iso-terrain.w828.webp", tags: ["solid", "voxel", "terrain", "isometric"] },
  { title: "ASCII Gyroid", slug: "ascii-gyroid", category: "ASCII", description: "Minimal-surface gyroid lattice sculpted out of glowing terminal characters.", poster: "ascii-gyroid.w828.webp", tags: ["ascii", "gyroid", "math", "shader"] },
  { title: "Paper Portal", slug: "papercut-portal", category: "Paper", description: "Nested recessed paper arches receding into a warm illuminated core.", poster: "papercut-portal.w828.webp", tags: ["paper", "portal", "tunnel", "depth"] },
  { title: "Laser Fall", slug: "rays-laser", category: "Light", description: "Vertical volumetric light curtains cascading gently across dark obsidian.", poster: "rays-laser.w828.webp", tags: ["light", "beams", "curtain", "vertical"] },
  { title: "Quad Split", slug: "quad-split", category: "Pixel", description: "Recursive quadtree subdivision cells pulsing to organic Perlin noise.", tags: ["pixel", "quadtree", "generative", "grid"] },
  { title: "Bead Helix", slug: "bead-helix", category: "Particles", description: "Intertwined double-helix strands of glossy specular beads rotating smoothly.", tags: ["particles", "helix", "3d", "organic"] },
  { title: "Code Rain", slug: "code-rain", category: "ASCII", description: "Refined architectural glyph streams drifting with soft cyan head glow.", tags: ["ascii", "rain", "terminal", "mono"] },
];

export const SHADERS: CatalogItem[] = RAW_SHADERS.map((s, i) =>
  makeItem(i, {
    ...s,
    kind: "shaders",
    visualStyle:
      s.category === "Glass"
        ? "shader-glass"
        : s.category === "Smoke"
          ? "shader-smoke"
          : s.category === "ASCII"
            ? "shader-ascii"
            : s.category === "Paper"
              ? "shader-paper"
              : s.category === "Light"
                ? "shader-light"
                : s.category === "Pixel"
                  ? "shader-pixel"
                  : s.category === "Particles"
                    ? "shader-particles"
                    : "shader-solid",
  })
);

// ============================================================
// 32 Sections (All 30 Homepage Sections + Features/Contact for /sections)
// ============================================================

const RAW_SECTIONS: Array<{
  title: string;
  category: string;
  poster?: string;
  description: string;
}> = [
  { title: "Rimestone", category: "Footer", description: "Monumental limestone-inspired editorial footer with oversized wordmark and quiet link columns." },
  { title: "Wickwalker", category: "Footer", description: "Atmospheric dusk-lit horizon footer pairing warm lantern glow with crisp newsletter signup." },
  { title: "Long Rein", category: "Footer", description: "Wide panoramic footer featuring a hairline grid, studio coordinates, and bold social rails." },
  { title: "Oakfold", category: "Footer", poster: "oakfold-poster.w828.webp", description: "Warm architectural timber-toned closing band with organic contour linework." },
  { title: "Hummock", category: "Footer", poster: "hummock-poster.w828.webp", description: "Rolling topographic ridge silhouette rising behind clean 4-column navigation." },
  { title: "Voussoir", category: "Footer", poster: "voussoir-poster.w828.webp", description: "Arched stone framing closing section with centered editorial manifesto." },
  { title: "Longgrass", category: "Footer", poster: "longgrass-poster.w828.webp", description: "Wind-swept botanical footer band with subtle parallax meadow silhouette." },
  { title: "Evenfall", category: "Footer", poster: "evenfall-poster.w828.webp", description: "Twilight gradient closing band that fades seamlessly from deep indigo into ink." },
  { title: "Salix", category: "Footer", poster: "salix-poster.w828.webp", description: "Delicate minimalist studio footer with vertical rule dividers and monospace colophon." },
  { title: "Billow", category: "Footer", poster: "billow-poster.w828.webp", description: "Soft atmospheric cloud-wave footer built for calm SaaS and creative platforms." },
  { title: "Cetus", category: "Footer", poster: "cetus-poster.w828.webp", description: "Deep-ocean wave linework footer anchored by a bold pill email capture." },
  { title: "Hark", category: "Footer", poster: "hark-poster.w828.webp", description: "High-contrast typographic footer with interactive hover-swap contact links." },
  { title: "Afloat", category: "Footer", poster: "afloat-poster.w828.webp", description: "Floating rounded card footer suspended cleanly above an ambient water reflection." },
  { title: "Umbra", category: "Footer", poster: "umbra-poster.w828.webp", description: "Eclipse-shadow closing section with subtle radial rim light and compact utility links." },
  { title: "Nocturna", category: "Footer", poster: "nocturna-poster.w828.webp", description: "Star-speckled midnight footer paired with luminous cyan status indicators." },
  { title: "Salar", category: "Footer", poster: "salar-poster.w828.webp", description: "Salt-flat mirror horizon footer delivering crisp symmetry and spacious typography." },
  { title: "Manis", category: "Footer", poster: "manis-poster.w828.webp", description: "Tactile layered-card closing band for design-forward product launches." },
  { title: "Marble Desert", category: "Footer", poster: "marble-desert-poster.w828.webp", description: "Sculpted dune curves under soft editorial lighting with full-bleed brand bleed." },
  { title: "Sienna Bridge", category: "Footer", poster: "sienna-bridge-poster.w828.webp", description: "Warm terracotta dusk bridge composition leading the eye straight to the primary CTA." },
  { title: "Drop a Line", category: "Footer", poster: "drop-a-line-poster.w828.webp", description: "Conversational studio closing section with huge interactive mailto display link." },
  { title: "Cosmos Dusk", category: "Footer", poster: "cosmos-dusk-poster.w828.webp", description: "Atmospheric gradient horizon band with subtle constellation points." },
  { title: "Bean Bag Nap", category: "Footer", poster: "bean-bag-nap-poster.w828.webp", description: "Playful illustrated studio footer with relaxed editorial charm." },
  { title: "Lighthouse Toile", category: "Footer", poster: "lighthouse-toile-v2-poster.w828.webp", description: "Engraved maritime coastal beacon illustration framed in crisp hairline rules." },
  { title: "Hill Country", category: "CTA", poster: "hill-country-v2.w828.webp", description: "Scenic rolling-hills CTA band with centered display headline and frosted pill button." },
  { title: "Portfolio Close", category: "Footer", poster: "portfolio-close-v2.w828.webp", description: "Designer portfolio closing band with live local time, availability dot, and next-project link." },
  { title: "Dune Card", category: "Footer", poster: "dune-card-v2.w828.webp", description: "Rounded inset desert-light footer container with balanced two-row navigation." },
  { title: "River Valley", category: "Footer", poster: "river-valley-v2.w828.webp", description: "Misty valley atmosphere closing section built for outdoor and editorial brands." },
  { title: "Meadow Capture", category: "CTA", poster: "meadow-capture-v2.w828.webp", description: "Warm newsletter and launch-capture CTA band over soft sunlit bokeh photography." },
  { title: "Wordmark Bleed", category: "Footer", poster: "wordmark-bleed-v2.w828.webp", description: "Edge-to-edge oversized fading brand wordmark anchored beneath crisp link columns." },
  { title: "Snow Summit", category: "Footer", poster: "snow-summit-v2.w828.webp", description: "Crisp alpine ridge footer combining cool glacial contrast with razor-sharp mono metadata." },
  { title: "Bento Capabilities", category: "Features", description: "Asymmetric dark-glass feature grid with live micro-diagrams and hairline hover borders." },
  { title: "Studio Brief Split", category: "Contact", description: "Two-column project intake band pairing direct email card with streamlined scoping fields." },
];

export const SECTIONS: CatalogItem[] = RAW_SECTIONS.map((s, i) =>
  makeItem(i, {
    ...s,
    kind: "sections",
    tags: [s.category.toLowerCase(), "section", "responsive", "layout"],
    visualStyle:
      s.category === "CTA"
        ? "section-cta"
        : s.category === "Features" || s.category === "Contact"
          ? "section-grid"
          : "section-footer",
  })
);

// ============================================================
// 30 UI Screens (All 30 Homepage UI Screens)
// ============================================================

const RAW_UI_SCREENS: Array<{
  title: string;
  category: string;
  poster?: string;
  description: string;
}> = [
  { title: "Tell", category: "Dashboard", description: "Clean editorial analytics workspace with crisp KPI hierarchy, live trend curves, and calm neutral surfaces." },
  { title: "Kopje", category: "Dashboard", description: "High-density operational console pairing monospace telemetry tables with tactile filter pills." },
  { title: "Couloir", category: "Dashboard", description: "Minimal command workspace featuring split-pane inspection, activity stream, and keyboard shortcuts." },
  { title: "Coralline", category: "Dashboard", poster: "coralline.w828.webp", description: "Warm-accented executive dashboard with balanced card rhythm and real-time cohort breakdown." },
  { title: "Vitrine", category: "Dashboard", poster: "vitrine.w828.webp", description: "Glassmorphic portfolio & asset showcase console engineered for creative studios." },
  { title: "Kerb", category: "Dashboard", poster: "kerb.w828.webp", description: "Precision logistics & fleet monitoring screen with route timeline and live status pills." },
  { title: "Nocturne", category: "Dashboard", poster: "nocturne-observatory.w828.webp", description: "Dark-mode observatory dashboard with glowing cyan signal charts and zero visual clutter." },
  { title: "Sunroom", category: "Dashboard", poster: "sunroom.w828.webp", description: "Bright airy team workspace blending soft daylight cards with effortless focus clarity." },
  { title: "Cantor", category: "Dashboard", poster: "cantor.w828.webp", description: "Structured data-modeling dashboard with sortable columns, inline charts, and quick filters." },
  { title: "Marais", category: "Dashboard", poster: "marais.w828.webp", description: "Refined European-editorial studio management screen with calendar timelines and client cards." },
  { title: "Quayline", category: "Dashboard", poster: "quayline.w828.webp", description: "Supply-chain and shipment hub with crisp tabular numbers and multi-stage progress bars." },
  { title: "Apsida", category: "Dashboard", poster: "apsida.w828.webp", description: "Orbit-inspired telemetry monitor built for developer infrastructure and uptime teams." },
  { title: "Ternwind", category: "Dashboard", poster: "ternwind.w828.webp", description: "Climate and energy-grid monitoring dashboard with smooth area curves and forecast tiles." },
  { title: "Narrows", category: "Health", poster: "narrows.w828.webp", description: "Calm biometric recovery and sleep tracking screen with soft rings and daily readiness scores." },
  { title: "Tempra", category: "Health", poster: "tempra.w828.webp", description: "Clinical-grade vitals and workout strain dashboard with clear trend bands." },
  { title: "Palpal", category: "Commerce", poster: "palpal.w828.webp", description: "Modern storefront operations screen tracking orders, conversion funnels, and inventory velocity." },
  { title: "Commerce Analytics", category: "Commerce", poster: "commerce-analytics.w828.webp", description: "Full-bleed ecommerce revenue & channel attribution dashboard with instant range switching." },
  { title: "Property Portfolio", category: "Property", poster: "property-portfolio.w828.webp", description: "Real-estate asset portfolio manager with occupancy metrics, yield cards, and map pins." },
  { title: "Project Roadmap", category: "Projects", poster: "project-roadmap.w828.webp", description: "Interactive Gantt-style product roadmap screen with milestone badges and team swimlanes." },
  { title: "Dark Wallet", category: "Finance", poster: "dark-wallet.w828.webp", description: "Obsidian multi-currency treasury and card wallet with crisp tabular balances and instant transfer drawer." },
  { title: "Banking Home", category: "Finance", poster: "banking-home.w828.webp", description: "Clean digital banking overview pairing cashflow curves with categorized transaction feeds." },
  { title: "People Directory", category: "People", poster: "people-directory.w828.webp", description: "Organization directory and HR workspace with department filters, timezone badges, and profile drawers." },
  { title: "Wallet Overview", category: "Finance", poster: "wallet-overview.w828.webp", description: "Minimal personal finance overview with savings buckets, allocation ring, and card controls." },
  { title: "Finance Desk", category: "Finance", poster: "finance-desk.w828.webp", description: "CFO runway and reconciliation console with live ledger tables and forecast toggles." },
  { title: "Gallery Storefront", category: "Media", poster: "gallery-storefront.w828.webp", description: "Curated digital art and media library UI with crisp hover metadata and playback drawer." },
  { title: "Health Tracker", category: "Health", poster: "health-tracker.w828.webp", description: "Daily habit, hydration, and activity dashboard with serene visual progression." },
  { title: "Client Desk", category: "Dashboard", poster: "client-desk.w828.webp", description: "Agency client portal displaying active deliverables, approvals, and milestone notes." },
  { title: "Widget Board", category: "Dashboard", poster: "widget-board.w828.webp", description: "Modular drag-friendly widget board combining weather, metrics, notes, and live activity." },
  { title: "Workspace Hub", category: "Dashboard", poster: "workspace-hub.w828.webp", description: "All-in-one product team home screen unifying docs, tasks, and release velocity." },
  { title: "Sales Console", category: "Dashboard", poster: "sales-console.w828.webp", description: "Pipeline velocity and deal-room console with weighted forecast charts and rep leaderboards." },
];

export const UI_SCREENS: CatalogItem[] = RAW_UI_SCREENS.map((u, i) =>
  makeItem(i, {
    ...u,
    kind: "ui",
    tags: [u.category.toLowerCase(), "ui", "app-screen", "react", "dashboard"],
    visualStyle:
      u.category === "Finance"
        ? "ui-finance"
        : u.category === "Health"
          ? "ui-health"
          : u.category === "Commerce"
            ? "ui-commerce"
            : u.category === "Media"
              ? "ui-media"
              : "ui-dashboard",
  })
);

export const ALL_CATALOG_ITEMS: CatalogItem[] = [
  ...TEMPLATES,
  ...COMPONENTS,
  ...SHADERS,
  ...SECTIONS,
  ...UI_SCREENS,
];

export function getCatalogByKind(kind: CatalogKind): CatalogItem[] {
  switch (kind) {
    case "templates":
      return TEMPLATES;
    case "components":
      return COMPONENTS;
    case "shaders":
      return SHADERS;
    case "sections":
      return SECTIONS;
    case "ui":
      return UI_SCREENS;
  }
}

export function getTemplateBySlug(slug: string): CatalogItem | undefined {
  return TEMPLATES.find((t) => t.slug === slug);
}

export function getItemById(id: string): CatalogItem | undefined {
  return ALL_CATALOG_ITEMS.find((item) => item.id === id);
}

export const CATEGORY_FILTERS: Record<CatalogKind, string[]> = {
  templates: ["All", "3D Builder", "Cinematic Scroll", "Walk-In", "Landing Page", "Hero Section", "Portfolio", "Ecommerce", "3D Website", "Background"],
  components: ["All", "Button", "Navigation", "Card", "Input", "Loader", "3D", "Text", "Background"],
  shaders: ["All", "Glass", "Solid", "Smoke", "ASCII", "Paper", "Light", "Pixel", "Particles"],
  sections: ["All", "Features", "Contact", "CTA", "Footer"],
  ui: ["All", "Dashboard", "Finance", "Commerce", "Health", "People", "Projects", "Property", "Media"],
};

export const LIBRARY_COUNTS = {
  templates: TEMPLATES.length,
  threeDBuilder: TEMPLATES.filter((t) => t.is3DBuilder).length,
  cinematicScroll: TEMPLATES.filter((t) => t.isCinematic).length,
  walkIn: TEMPLATES.filter((t) => t.isWalkIn).length,
  components: COMPONENTS.length,
  shaders: SHADERS.length,
  sections: SECTIONS.length,
  ui: UI_SCREENS.length,
  starterFree: TEMPLATES.filter((t) => t.isStarter).length,
  total: ALL_CATALOG_ITEMS.length,
};

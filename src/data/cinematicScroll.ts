import { readFileSync } from "fs";
import path from "path";

export interface CinematicScrollMeta {
  slug: string;
  title: string;
  scrollMechanic: string;
  bestFor: string;
  description: string;
  webpPath: string;
  promptUrl: string;
  liveDemoUrl: string;
  promptFilename: string;
}

export const CINEMATIC_SCROLL_SITES: CinematicScrollMeta[] = [
  {
    slug: "burger-stack",
    title: "Emberbun",
    scrollMechanic: "Exploded-layer product float & reassembly on scroll",
    bestFor: "Food, restaurants, CPG, hardware tear-downs & layered products",
    description:
      "A burger floats apart into labelled layers, closes again and joins the whole menu.",
    webpPath: "/cinematic-scroll/burger-stack.webp",
    promptUrl:
      "https://github.com/Motionsites-AI/cinematic-scroll/blob/main/plugins/cinematic-scroll-websites/skills/cinematic-scroll-websites/references/prompts/burger-stack.md",
    liveDemoUrl: "https://motionsites.ai/design/burger-stack",
    promptFilename: "burger-stack.md",
  },
  {
    slug: "energy-fibres",
    title: "Ambrel",
    scrollMechanic: "Pure-code kinetic light strands morphing into a dashboard",
    bestFor: "SaaS, AI, biotech & tech launches with no film required",
    description:
      "Strands of light change shape scene after scene and end in a dashboard. All code, no film.",
    webpPath: "/cinematic-scroll/energy-fibres.webp",
    promptUrl:
      "https://github.com/Motionsites-AI/cinematic-scroll/blob/main/plugins/cinematic-scroll-websites/skills/cinematic-scroll-websites/references/prompts/energy-fibres.md",
    liveDemoUrl: "https://motionsites.ai/design/energy-fibres",
    promptFilename: "energy-fibres.md",
  },
  {
    slug: "coffee-spiral-scroll",
    title: "Coffee Spiral",
    scrollMechanic: "Macro vortex dive transitioning into product showcase",
    bestFor: "Coffee roasters, drinks, spirits & sensory ecommerce brands",
    description:
      "The camera dives into a spinning espresso and comes out at the coffee bags.",
    webpPath: "/cinematic-scroll/coffee-spiral-scroll.webp",
    promptUrl:
      "https://github.com/Motionsites-AI/cinematic-scroll/blob/main/plugins/cinematic-scroll-websites/skills/cinematic-scroll-websites/references/prompts/coffee-spiral-scroll.md",
    liveDemoUrl: "https://motionsites.ai/design/coffee-spiral-scroll",
    promptFilename: "coffee-spiral-scroll.md",
  },
  {
    slug: "stone-mill-matcha",
    title: "Stone Mill Matcha",
    scrollMechanic: "Process-to-pour storytelling landing in a storefront",
    bestFor: "Artisanal makers, craft tea/coffee, skincare & origin stories",
    description:
      "A stone mill grinds the tea, it pours down the page, and you land in the shop.",
    webpPath: "/cinematic-scroll/stone-mill-matcha.webp",
    promptUrl:
      "https://github.com/Motionsites-AI/cinematic-scroll/blob/main/plugins/cinematic-scroll-websites/skills/cinematic-scroll-websites/references/prompts/stone-mill-matcha.md",
    liveDemoUrl: "https://motionsites.ai/design/stone-mill-matcha",
    promptFilename: "stone-mill-matcha.md",
  },
  {
    slug: "knitwear",
    title: "Knitwear",
    scrollMechanic: "Macro texture tracking revealing the finished garment",
    bestFor: "Fashion, apparel, textiles & tactile craft collections",
    description:
      "A ball of red yarn rolls across a world of wool that turns out to be a jumper.",
    webpPath: "/cinematic-scroll/knitwear.webp",
    promptUrl:
      "https://github.com/Motionsites-AI/cinematic-scroll/blob/main/plugins/cinematic-scroll-websites/skills/cinematic-scroll-websites/references/prompts/knitwear.md",
    liveDemoUrl: "https://motionsites.ai/design/knitwear",
    promptFilename: "knitwear.md",
  },
  {
    slug: "protein-bars",
    title: "Stride",
    scrollMechanic: "3D hero object traveling down the page into the shop",
    bestFor: "CPG snacks, supplements, wellness & single-SKU product launches",
    description:
      "One 3D bar turns, travels down the page and lands in the shop.",
    webpPath: "/cinematic-scroll/protein-bars.webp",
    promptUrl:
      "https://github.com/Motionsites-AI/cinematic-scroll/blob/main/plugins/cinematic-scroll-websites/skills/cinematic-scroll-websites/references/prompts/protein-bars.md",
    liveDemoUrl: "https://motionsites.ai/design/protein-bars",
    promptFilename: "protein-bars.md",
  },
  {
    slug: "freight-services-hero",
    title: "Haulpoint",
    scrollMechanic: "Industrial action hero leading into sliding service cards",
    bestFor: "Logistics, freight, moving, B2B services & construction",
    description:
      "A container is lifted onto a truck, then the services slide past.",
    webpPath: "/cinematic-scroll/freight-services-hero.webp",
    promptUrl:
      "https://github.com/Motionsites-AI/cinematic-scroll/blob/main/plugins/cinematic-scroll-websites/skills/cinematic-scroll-websites/references/prompts/freight-services-hero.md",
    liveDemoUrl: "https://motionsites.ai/design/freight-services-hero",
    promptFilename: "freight-services-hero.md",
  },
  {
    slug: "fox-couture",
    title: "Novu",
    scrollMechanic: "Orbital runway walk with synchronized camera motion",
    bestFor: "Streetwear, creative campaigns, character brands & drops",
    description:
      "A fox in a varsity jacket walks like a model while the camera moves around it.",
    webpPath: "/cinematic-scroll/fox-couture.webp",
    promptUrl:
      "https://github.com/Motionsites-AI/cinematic-scroll/blob/main/plugins/cinematic-scroll-websites/skills/cinematic-scroll-websites/references/prompts/fox-couture.md",
    liveDemoUrl: "https://motionsites.ai/design/fox-couture",
    promptFilename: "fox-couture.md",
  },
  {
    slug: "moss-island",
    title: "Mossline",
    scrollMechanic: "Aerial drone flyover landing on editorial info points",
    bestFor: "Travel, architecture, nature brands, climate & destinations",
    description:
      "Fly over a floating moss island and land where the information is.",
    webpPath: "/cinematic-scroll/moss-island.webp",
    promptUrl:
      "https://github.com/Motionsites-AI/cinematic-scroll/blob/main/plugins/cinematic-scroll-websites/skills/cinematic-scroll-websites/references/prompts/moss-island.md",
    liveDemoUrl: "https://motionsites.ai/design/moss-island",
    promptFilename: "moss-island.md",
  },
  {
    slug: "renaissance-film",
    title: "Renaissance Film",
    scrollMechanic: "Infinite nested pull-back reveal sequence",
    bestFor: "Studios, film houses, galleries, museums & storytelling agencies",
    description:
      "One long pull back: every picture turns out to be inside a bigger one.",
    webpPath: "/cinematic-scroll/renaissance-film.webp",
    promptUrl:
      "https://github.com/Motionsites-AI/cinematic-scroll/blob/main/plugins/cinematic-scroll-websites/skills/cinematic-scroll-websites/references/prompts/renaissance-film.md",
    liveDemoUrl: "https://motionsites.ai/design/renaissance-film",
    promptFilename: "renaissance-film.md",
  },
];

const CINEMATIC_DIR = path.join(process.cwd(), "src", "data", "cinematic-scroll");

export function readCinematicPrompt(slug: string): string | null {
  const site = CINEMATIC_SCROLL_SITES.find((s) => s.slug === slug);
  if (!site) return null;
  try {
    return readFileSync(
      path.join(CINEMATIC_DIR, "prompts", site.promptFilename),
      "utf8"
    );
  } catch {
    return null;
  }
}

export function readCinematicDocs(): {
  skillMd: string;
  craftMd: string;
  mediaMd: string;
  scrubJs: string;
} {
  const safeRead = (file: string) => {
    try {
      return readFileSync(path.join(CINEMATIC_DIR, file), "utf8");
    } catch {
      return "";
    }
  };
  return {
    skillMd: safeRead("SKILL.md"),
    craftMd: safeRead("craft.md"),
    mediaMd: safeRead("media.md"),
    scrubJs: safeRead("scrub.js"),
  };
}

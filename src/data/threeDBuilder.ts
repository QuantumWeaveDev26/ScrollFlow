import { readFileSync } from "fs";
import path from "path";

export interface ThreeDBuilderMeta {
  slug: string;
  title: string;
  mechanic: string;
  bestFor: string;
  description: string;
  webpPath: string;
  promptUrl: string;
  repoUrl: string;
  liveDemoUrl: string;
  promptFilename: string;
}

export const THREE_D_BUILDER_SITES: ThreeDBuilderMeta[] = [
  {
    slug: "big-wave-rider",
    title: "Big Wave Rider",
    mechanic: "Playable real-time Three.js ocean simulation",
    bestFor: "Outdoor sports, games, travel campaigns & interactive launches",
    description:
      "A jet ski over giant waves in a live ocean. Press Play and ride it yourself — full Three.js scene in one HTML file.",
    webpPath: "/3d-builder/big-wave-rider.webp",
    promptUrl: "https://github.com/Motionsites-AI/big-wave-rider/blob/main/PROMPT.md",
    repoUrl: "https://github.com/Motionsites-AI/big-wave-rider",
    liveDemoUrl: "https://motionsites-ai.github.io/big-wave-rider/",
    promptFilename: "big-wave-rider.md",
  },
  {
    slug: "hot-sauce",
    title: "Hot Sauce",
    mechanic: "Refractive 3D glass bottle fixed over scrolling typography",
    bestFor: "Beverages, CPG condiments, spirits & bold single-SKU drops",
    description:
      "One glass bottle stays in the middle while the page scrolls behind it, bending giant type through the sauce.",
    webpPath: "/3d-builder/hot-sauce.webp",
    promptUrl: "https://github.com/Motionsites-AI/hot-sauce/blob/main/PROMPT.md",
    repoUrl: "https://github.com/Motionsites-AI/hot-sauce",
    liveDemoUrl: "https://motionsites-ai.github.io/hot-sauce/",
    promptFilename: "hot-sauce.md",
  },
  {
    slug: "auvane-hearing-aids",
    title: "Auvane Hearing Aids",
    mechanic: "Scroll-linked exploded hardware reveal to glowing core",
    bestFor: "Consumer electronics, medtech, wearables & hardware launches",
    description:
      "A pearl case opens and scrolling takes a pair of hearing aids apart, down to a glowing core — modelled in code.",
    webpPath: "/3d-builder/auvane-hearing-aids.webp",
    promptUrl: "https://github.com/Motionsites-AI/auvane-hearing-aids/blob/main/PROMPT.md",
    repoUrl: "https://github.com/Motionsites-AI/auvane-hearing-aids",
    liveDemoUrl: "https://motionsites-ai.github.io/auvane-hearing-aids/",
    promptFilename: "auvane-hearing-aids.md",
  },
  {
    slug: "blood-lab",
    title: "Blood Lab",
    mechanic: "Live colliding 3D particle cells transitioning into landing page",
    bestFor: "Biotech, diagnostics, health startups & science brands",
    description:
      "Red blood cells stream past and bump into each other, then the scene shrinks cleanly into a full landing page.",
    webpPath: "/3d-builder/blood-lab.webp",
    promptUrl: "https://github.com/Motionsites-AI/blood-lab/blob/main/PROMPT.md",
    repoUrl: "https://github.com/Motionsites-AI/blood-lab",
    liveDemoUrl: "https://motionsites-ai.github.io/blood-lab/",
    promptFilename: "blood-lab.md",
  },
  {
    slug: "vhs-archive",
    title: "VHS Archive",
    mechanic: "Pure CSS 3D curved draggable shelf with film detail view",
    bestFor: "Archives, film libraries, music catalogs & editorial collections",
    description:
      "Drag through a curved shelf of worn VHS tapes and open one for its story. Pure CSS 3D — zero library needed.",
    webpPath: "/3d-builder/vhs-archive.webp",
    promptUrl: "https://github.com/Motionsites-AI/vhs-archive/blob/main/PROMPT.md",
    repoUrl: "https://github.com/Motionsites-AI/vhs-archive",
    liveDemoUrl: "https://motionsites-ai.github.io/vhs-archive/",
    promptFilename: "vhs-archive.md",
  },
  {
    slug: "feather-atlas",
    title: "Feather Atlas",
    mechanic: "Orbitable 3D specimen viewer with live field notes",
    bestFor: "Museums, education, nature guides & interactive encyclopedias",
    description:
      "Turn and zoom a detailed 3D hoopoe and kingfisher, with interactive species field notes beside them.",
    webpPath: "/3d-builder/feather-atlas.webp",
    promptUrl: "https://github.com/Motionsites-AI/feather-atlas/blob/main/PROMPT.md",
    repoUrl: "https://github.com/Motionsites-AI/feather-atlas",
    liveDemoUrl: "https://motionsites-ai.github.io/feather-atlas/",
    promptFilename: "feather-atlas.md",
  },
  {
    slug: "glass-ornaments",
    title: "Glass Ornaments",
    mechanic: "3D falling snow scene with scroll-to-shop basket",
    bestFor: "Seasonal drops, luxury glass/homeware & boutique storefronts",
    description:
      "A glass tree in falling snow, then three ornaments tumble in one by one, each with a basket and order form.",
    webpPath: "/3d-builder/glass-ornaments.webp",
    promptUrl: "https://github.com/Motionsites-AI/glass-ornaments/blob/main/PROMPT.md",
    repoUrl: "https://github.com/Motionsites-AI/glass-ornaments",
    liveDemoUrl: "https://motionsites-ai.github.io/glass-ornaments/",
    promptFilename: "glass-ornaments.md",
  },
  {
    slug: "future-fashion",
    title: "Future Fashion",
    mechanic: "Cursor-tracking 3D glass figure over animated violet sky",
    bestFor: "Fashion launches, streetwear drops & studio hero moments",
    description:
      "A translucent blue glass figure turns toward the cursor while the headline slides past above the clouds.",
    webpPath: "/3d-builder/future-fashion.webp",
    promptUrl: "https://github.com/Motionsites-AI/future-fashion/blob/main/PROMPT.md",
    repoUrl: "https://github.com/Motionsites-AI/future-fashion",
    liveDemoUrl: "https://motionsites-ai.github.io/future-fashion/",
    promptFilename: "future-fashion.md",
  },
];

const THREE_D_DIR = path.join(process.cwd(), "src", "data", "3d-builder");

export function readThreeDPrompt(slug: string): string | null {
  const site = THREE_D_BUILDER_SITES.find((s) => s.slug === slug);
  if (!site) return null;
  try {
    return readFileSync(
      path.join(THREE_D_DIR, "prompts", site.promptFilename),
      "utf8"
    );
  } catch {
    return null;
  }
}

export function readThreeDDocs(): {
  skillMd: string;
  craftMd: string;
  modelsMd: string;
  stageJs: string;
} {
  const safeRead = (file: string) => {
    try {
      return readFileSync(path.join(THREE_D_DIR, file), "utf8");
    } catch {
      return "";
    }
  };
  return {
    skillMd: safeRead("SKILL.md"),
    craftMd: safeRead("craft.md"),
    modelsMd: safeRead("models.md"),
    stageJs: safeRead("stage.js"),
  };
}

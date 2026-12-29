import { readFileSync } from "fs";
import path from "path";

export interface WalkInSiteMeta {
  slug: string;
  title: string;
  walkStyle: string;
  bestFor: string;
  description: string;
  webpPath: string;
  githubUrl: string;
  liveDemoUrl: string;
  cloneCommand: string;
  promptFilename: string;
}

export const WALK_IN_SITES: WalkInSiteMeta[] = [
  {
    slug: "bakery-tour",
    title: "Bakery Tour",
    walkStyle: "Free movement between rooms with minimap & live scene switches",
    bestFor: "Interactive spaces where the place itself is the product",
    description:
      "Walk through a Paris bakery. Flip the light and oven switches, follow the minimap and fill a croissant box.",
    webpPath: "/walk-in/bakery-tour.webp",
    githubUrl: "https://github.com/Motionsites-AI/bakery-tour",
    liveDemoUrl: "https://motionsites.ai/design/bakery-tour",
    cloneCommand: "Clone https://github.com/Motionsites-AI/bakery-tour and preview it.",
    promptFilename: "bakery-tour.md",
  },
  {
    slug: "gym-flythrough",
    title: "Gym Flythrough",
    walkStyle: "Single scroll-driven camera flythrough + overhead reveal",
    bestFor: "Gyms, venues, offices, showrooms with one main room",
    description:
      "Scrolling flies a camera down the gym floor, past the showcase cards and up to an overhead view of the whole gym.",
    webpPath: "/walk-in/gym-flythrough.webp",
    githubUrl: "https://github.com/Motionsites-AI/gym-flythrough",
    liveDemoUrl: "https://motionsites.ai/design/gym-flythrough",
    cloneCommand: "Clone https://github.com/Motionsites-AI/gym-flythrough and preview it.",
    promptFilename: "gym-flythrough.md",
  },
  {
    slug: "ghost-gallery",
    title: "Ghost Gallery",
    walkStyle: "Real 3D Three.js curved candle-lit hall by scroll or drag",
    bestFor: "Galleries, print shops, portfolios, boutiques (6–20 items)",
    description:
      "Walk a curved, candle-lit hall of ghost paintings. Open a print, pick its options and add it to the bag.",
    webpPath: "/walk-in/ghost-gallery.webp",
    githubUrl: "https://github.com/Motionsites-AI/ghost-gallery",
    liveDemoUrl: "https://motionsites.ai/design/print-gallery",
    cloneCommand: "Clone https://github.com/Motionsites-AI/ghost-gallery and preview it.",
    promptFilename: "ghost-gallery.md",
  },
  {
    slug: "chaverse-tea-house",
    title: "Chaverse Tea House",
    walkStyle: "One-shot atmospheric walk-in film landing on an ink-brush slider",
    bestFor: "Restaurants, cafes, bars, brands with signature products",
    description:
      "A short film walks down a lantern-lit lane into a Japanese tea house, then six teas switch with an ink-brush sweep.",
    webpPath: "/walk-in/chaverse-tea-house.webp",
    githubUrl: "https://github.com/Motionsites-AI/chaverse-tea-house",
    liveDemoUrl: "https://motionsites.ai/design/tea-house",
    cloneCommand: "Clone https://github.com/Motionsites-AI/chaverse-tea-house and preview it.",
    promptFilename: "chaverse-tea-house.md",
  },
  {
    slug: "barbershop-walk-in",
    title: "Barbershop Walk-In",
    walkStyle: "Scroll-scrubbed film from street through brass doors to the chair",
    bestFor: "Salons, clinics, studios, cafes, shops — the safest default",
    description:
      "Scrolling walks you from the night street, through the brass doors and down the aisle to the barber's chair.",
    webpPath: "/walk-in/barbershop-walk-in.webp",
    githubUrl: "https://github.com/Motionsites-AI/barbershop-walk-in",
    liveDemoUrl: "https://motionsites.ai/design/barbershop-walk-in",
    cloneCommand: "Clone https://github.com/Motionsites-AI/barbershop-walk-in and preview it.",
    promptFilename: "barbershop-walk-in.md",
  },
  {
    slug: "alpine-tower-ride",
    title: "Alpine Tower Ride",
    walkStyle: "Multi-stop elevator ride joining stills with short flight clips",
    bestFor: "Buildings, hotels, real estate, towers with distinct floors",
    description:
      "Scrolling rides the elevator of an alpine tower, from the lobby to the penthouse and the rooftop pool.",
    webpPath: "/walk-in/alpine-tower-ride.webp",
    githubUrl: "https://github.com/Motionsites-AI/alpine-tower-ride",
    liveDemoUrl: "https://motionsites.ai/design/alpine-tower-ride",
    cloneCommand: "Clone https://github.com/Motionsites-AI/alpine-tower-ride and preview it.",
    promptFilename: "alpine-tower-ride.md",
  },
  {
    slug: "climbing-gym",
    title: "Climbing Gym",
    walkStyle: "Interactive 3D walk-through with live light/hold switches & minimap",
    bestFor: "Climbing gyms, fitness spaces, studios & interactive venue tours",
    description:
      "An interactive 3D walk through a climbing gym: live light and hold switches, walk-in camera, minimap and a day pass.",
    webpPath: "/walk-in/climbing-gym.jpg",
    githubUrl: "https://github.com/Motionsites-AI/climbing-gym",
    liveDemoUrl: "https://motionsites-ai.github.io/climbing-gym/",
    cloneCommand: "Clone https://github.com/Motionsites-AI/climbing-gym and preview it.",
    promptFilename: "climbing-gym.md",
  },
];

const WALK_IN_DIR = path.join(process.cwd(), "src", "data", "walk-in");

export function readWalkInPrompt(slug: string): string | null {
  const site = WALK_IN_SITES.find((s) => s.slug === slug);
  if (!site) return null;
  try {
    return readFileSync(
      path.join(WALK_IN_DIR, "prompts", site.promptFilename),
      "utf8"
    );
  } catch {
    return null;
  }
}

export function readWalkInDocs(): {
  skillMd: string;
  scrubMd: string;
  mediaMd: string;
} {
  const safeRead = (file: string) => {
    try {
      return readFileSync(path.join(WALK_IN_DIR, file), "utf8");
    } catch {
      return "";
    }
  };
  return {
    skillMd: safeRead("SKILL.md"),
    scrubMd: safeRead("scrub.md"),
    mediaMd: safeRead("media.md"),
  };
}

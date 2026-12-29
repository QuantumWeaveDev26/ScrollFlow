# ScrollFlow

Open-access Next.js App Router platform for scroll-driven websites, **Cinematic Scroll**, **Walk-In Skill**, GPU shaders, interactive components, modular sections, and UI app screens — featuring a built-in **Website Builder** (`/builder`), **Live Full-Site Template Editor**, saved workspace drafts, and a live **MCP JSON-RPC 2.0** server (`/api/mcp`).

No pricing tiers, no paywalls, and zero native C++ dependencies.

## Library Contents (191 Items)

- **66 Website Templates** — including:
  - **30** Homepage & 3D WebGL templates
  - **11** Starter templates (`/free`)
  - **10** **Cinematic Scroll** designs (`/cinematic-scroll`, MIT — `Motionsites-AI/cinematic-scroll`) with animated `.webp` previews, verbatim prompts, `SKILL.md`, `craft.md`, `media.md`, and `scrub.js`
  - **8** **3D Website Builder** designs (`/3d-builder`, MIT — `Motionsites-AI/3d-website-builder`) with animated `.webp` previews, live demos, verbatim prompts, `SKILL.md`, `craft.md`, `models.md`, and `stage.js`
  - **7** **Walk-In Skill** designs (`/walk-in`, MIT — `Motionsites-AI/walk-in-skill` + `climbing-gym`) with previews and verbatim prompts
- **33 Components** (`/components`) — buttons, navigation, cards, inputs, loaders, 3D, text
- **30 GPU Shaders** (`/shaders`) — glass, solid, smoke, ASCII, paper, light, pixel, particles
- **32 Sections** (`/sections`) — features, contact, CTAs, footers
- **30 UI App Screens** (`/ui`) — dashboards, finance, commerce, health, people, projects, property, media

## Key Features

- **Skills Hub (`/skills`)** — all 3 integrated MIT skills (25 full sites) in one place.
- **In-Website Website Builder (`/builder`)** — create a new responsive website directly inside ScrollFlow from 4 starter presets or any of the 66 templates. Add, edit, reorder, or remove sections (`Hero`, `Features`, `Stats`, `About`, `FAQ`, `CTA`, `Footer`), switch color themes & font pairings, preview in Desktop / Tablet / Mobile / Fullscreen, save drafts to `/account`, and export self-contained `index.html` or React `.tsx`.
- **Live Full-Site Template Editor (`/templates/[slug]`)** — edit brand copy, CTAs, email, and colors live with Desktop/Mobile/Fullscreen iframe preview, HTML/TSX export, and verbatim prompts prefixed with your overrides.
- **Global Search (`⌘K` / `Ctrl+K`)** — instant search across all 191 items and pages.
- **Saved Workspace (`/account`)** — bookmark favorites, reopen saved Builder projects (`/builder?edit=<id>`), and reopen template drafts (`/templates/[slug]?edit=<id>`).
- **MCP Server (`/api/mcp`, v1.3.0)** — JSON-RPC 2.0 endpoint with CORS exposing `search_library`, `get_prompt`, `get_3d_builder_skill`, `get_walk_in_skill`, `get_cinematic_scroll_skill`, and `list_categories`.

## Quick Start

### Windows (Command Prompt)

```cmd
git clone https://github.com/QuantumWeaveDev26/ScrollFlow.git
cd ScrollFlow
npm install
npm run build
npm start
```

### Pull Latest Updates

```cmd
cd ScrollFlow
git pull origin main
npm install
npm run build
npm start
```

### Development Mode (macOS / Linux / Windows)

```bash
npm install
npm run dev
```

Open `http://localhost:3000`:
- Homepage (all 57 templates & full catalog): `http://localhost:3000`
- Website Builder: `http://localhost:3000/builder`
- Cinematic Scroll: `http://localhost:3000/cinematic-scroll`
- Walk-In Skill: `http://localhost:3000/walk-in`
- MCP Setup: `http://localhost:3000/mcp`

## Environment Variables

Set this in `.env.local` (or in Hostinger's Environment Variables) so `sitemap.xml` and `robots.txt` use your live domain:

```env
NEXT_PUBLIC_SITE_URL=https://yourdomain.com
```

## Hostinger Deployment

This app uses Next.js App Router with atomic JSON persistence in `./data/scrollflow-db.json` and `images.unoptimized: true`, making it ready for **Hostinger Node.js Web App** hosting or a Hostinger VPS:

1. Connect the repository in Hostinger hPanel → **Websites → Add Website → Node.js Web App**.
2. Set Node.js version to **20.x or 22.x**.
3. Configure commands:
   - **Install command**: `npm install`
   - **Build command**: `npm run build`
   - **Start command**: `npm run start`
4. Set `NEXT_PUBLIC_SITE_URL` to your live domain.
5. Ensure the project folder is writable so `./data/scrollflow-db.json` persists users, sessions, favorites, saved Builder projects/drafts, newsletter emails, and Studio requests.

*(You can also export standalone `index.html` files from `/builder` and upload them directly to static hosting.)*

## Routes & APIs

- **Pages**: `/`, `/builder`, `/templates`, `/templates/[slug]`, `/cinematic-scroll`, `/walk-in`, `/free`, `/components`, `/shaders`, `/sections`, `/ui`, `/mcp`, `/ebook`, `/why-scrollflow`, `/faq`, `/contact`, `/login`, `/account`, `/terms`, `/privacy`
- **APIs**: `/api/health`, `/api/catalog`, `/api/custom-templates`, `/api/mcp`, `/api/auth/*`, `/api/favorites`, `/api/newsletter`, `/api/contact`, `/api/copy-event`

## Open-Source Credits

- **Cinematic Scroll** (`src/data/cinematic-scroll/`, `public/cinematic-scroll/`): MIT — [Motionsites-AI/cinematic-scroll](https://github.com/Motionsites-AI/cinematic-scroll)
- **Walk-In Skill** (`src/data/walk-in/`, `public/walk-in/`): MIT — [Motionsites-AI/walk-in-skill](https://github.com/Motionsites-AI/walk-in-skill)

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
## Local AI studio on Windows

Run `pwsh -File ./start-ai.ps1` from the repository after installing dependencies. Open http://127.0.0.1:3141/builder. The launcher starts a dedicated llama.cpp process on loopback port 18479 with an ephemeral API key. Stop the launcher with Ctrl+C to shut it down. The default model directory is D:/Crawlix-LocalAI. Override with -ModelRoot pointing to a folder containing bin/llama-server.exe and models/Qwen3-4B-Instruct-2507-Q4_K_M.gguf. Model files are external.

Choose New site and describe the name, customers, offer, style and email. Each new site replaces the current canvas and is autosaved locally. Download important work first. The editor switches to Edit current after generation. Ask for a specific headline, palette, layout, services or FAQ revision. Undo restores the previous project. Review every claim and test links before publishing. The local model can invent details. Generation starts a local preview only. Nothing is published externally.

Generation uses a fixed local endpoint and structured fields. It does not execute model-generated code. Hosted builds use the dedicated model service in compose.hostinger.yaml. Keep this development server private. Generated HTML may still request external fonts or user-specified images.


### Local site packages

Use Node 22.14+ with desktop Chrome and install dev dependencies. Run `npm run studio`. Enter a brief, then optionally add a separate line like `Products: Bread ₹120, Cake ₹500`. Include up to 24 comma-separated items priced in whole INR. To revise a site, try `Hide about page; use grid layout; Products: Cake ₹550`. The page switches support Services, About, FAQ and Shop. Restore a hidden page with `Show about page`. AI copy changes are probabilistic. Check prices, promises and contact details.

Each successful generation or revision creates a new two-hour loopback preview, SQLite file, screenshots and ZIP in `data/sites/<id>`. Builds do not share records. Manual canvas edits require Build & test current site. The multipage package is a separate renderer for the site's hero, services, story, FAQs, contact and optional products. Its layout differs from the one-page canvas. Single-page HTML and TSX exports do not include this backend.

The site ZIP excludes records. Extract it and run `node server.mjs` or double-click start.cmd. Visit http://127.0.0.1:8080 and use `node records.mjs` to inspect saved inquiries and unpaid orders. For Docker use `docker compose up --build` from the extracted folder. External deployment requires TLS, a public origin, operational backups, abuse prevention and review. The exported server supports optional Razorpay payment links using merchant-provided server environment variables RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET. Confirm actual payments in Razorpay before fulfillment. No email relay is configured. The local records directory contains private information. Don't publish or commit it.

Run `node studio-runtime/check-layouts.mjs` for fast compiler checks. With the studio running, use `npm run test:studio` to drive Chrome through generation and edits, unpack a ZIP into an isolated test folder, submit fictional records, reject bad quantities, restart the server and check SQLite. The test requires the local model. Chrome screenshots check rendering and horizontal overflow at 390, 768 and 1440px. The automatic repair is scoped to horizontal overflow. The generated OBJ, PNG and looping silent WebM are procedural, not stock photography.


## Hosted studio

Use compose.hostinger.yaml with SCROLLFLOW_IMAGE pinned to the GitHub Actions commit image, a random SCROLLFLOW_AI_KEY in the server environment and models/qwen.gguf (Qwen2.5-1.5B-Instruct Q4_K_M, SHA256 6a1a2eb6d15622bf3c96857206351ba97e1af16c30d7a74ee38970e434e9407e). Never commit model files, runtime data or keys. The model runs on a private Docker network. The web service uses the existing Traefik edge network and HTTPS hostname. The data volume must be writable by UID 1001. Hosted preview links and downloads expire after two hours. Files and test records persist on the server until separately removed. Avoid submitting private data to previews. The server refuses builds below 2 GiB free.

Run node studio-runtime/release-test.mjs <llama-server-path> <gguf-path> after npm run build to exercise the same-origin production preview and standalone project export locally. The automated payment test uses an injected fixture. Real merchant payments are never initiated by this test suite.

Add a custom request page by placing `Form: Event request | Name, Date, Guest count` on a separate line, with up to eight fields. The form always includes email. Records appear under contact with the request title and answers. Booking requests do not reserve inventory or calendar slots. Use fictional data on temporary previews. The model can select procedural flower, wave, orbit or loaf geometry for the exported visual assets.

### Studio applications, media and design review

Ask for a tracker or CRM and Qwen will suggest fields. Specify a schema on a separate line to control them, for example `App: Projects | Client, Deadline, Budget`. The App page supports create, edit, complete, reopen, delete, status filters, search and JSON export. Data is browser-local and isolated by build URL. Download records before switching builds. Avoid using temporary previews for confidential data.

Qwen composes an illustration as a constrained scene. The renderer turns it into a PNG and four-second WebM. The project ZIP also includes the scene JSON and a separate procedural OBJ. No image service or GPU is needed. These are graphic illustrations. The browser compares layout geometry for four designs across three widths. Auto redesign selects an alternative to the current canvas layout. Inspect the final screenshots and review all generated facts.

To enable Google Identity Services, register the production HTTPS origin with a Google Web client, set GOOGLE_CLIENT_ID in the Compose environment and recreate the web service. No Google client secret is used. Google accounts are keyed by verified subject. Existing email accounts are not automatically linked. Run `node studio-runtime/identity-test.mjs` for signed identity fixtures and `node studio-runtime/release-test.mjs <llama-server> <model.gguf> app` after the production build for app, media and redesign tests.

### Publishing and release history

Sign in **before** building on the hosted studio. Open **Publish & manage websites** to choose a tested build. New public websites receive a stable, searchable URL. Choose an existing destination to update it, restore a previous release or take it offline. The builder lists the latest 30 signed-in builds plus versions for the selected destination. Guest previews and package downloads still expire after two hours. Keep the ZIP for an independent backup.

The owner can read the latest 100 submissions per public site in the builder. The inbox stays with the destination across releases. Taking a site offline keeps its records. Tracker rows remain browser-local. Back up the entire data volume including releases.sqlite and data/sites together. Keep version directories when cleaning up previews. A single Node instance owns this filesystem. No automatic retention or multi-host replication is configured.

Every build exercises available forms in an isolated browser with intercepted submissions, checks tracker persistence when present and includes quality.json in the ZIP. To run real publishing, rollback and inbox tests, set TEST_RELEASES=1 before running the app release test. It creates isolated QA accounts using example.invalid and takes the test destination offline. Use a test database where possible.

### Template-first workflow

Open /builder, choose a gallery layout and edit the copy directly or choose Write website copy. The AI receives a text-only schema. Gallery thumbnails, editor, HTML download and hosted template builds share the same renderer. Sign in before saving drafts or preparing a public build. Enter your contact email and review the wording before publishing. The freeform multipage studio remains at /builder?mode=studio.

Gallery layouts are ScrollFlow adaptations. Original posters and videos are separate references. For 15 source-backed designs, Edit original MotionSites design opens the pinned upstream HTML in a separate sandbox. The original editor supports static text replacement and HTML download with externally hosted dependencies. Dynamic script content and text baked into images are outside its scope. Each public/originals JSON includes its MotionSites source URL, revision and MIT license in the final HTML chunk.

Run node studio-runtime/release-test.mjs <llama-server> <gguf> templates against a local production build for template copy, draft, publishing, catalog and contact tests. The test creates a QA account and takes its test site offline.

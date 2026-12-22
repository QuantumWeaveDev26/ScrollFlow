# ScrollFlow

Full Next.js App Router rebuild of ScrollFlow — dark-mode scroll-driven template, component, shader, section, and UI screen prompt library with an open-access catalog (no pricing or paywalls), built-in auth, favorites persistence, Studio contact intake, newsletter signups, and a live MCP JSON-RPC endpoint (`/api/mcp`).

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Production Build & Hostinger Deployment

This app uses Next.js App Router with zero native C++ dependencies (JSON persistence in `./data/scrollflow-db.json` and `images.unoptimized: true`), making it plug-and-play on **Hostinger Node.js Web App** hosting or a Hostinger VPS:

1. Upload the repository (or connect your GitHub repo in Hostinger hPanel → **Websites → Add Website → Node.js Web App**).
2. Set Node.js version to **20.x or 22.x**.
3. Configure commands:
   - **Install command**: `npm install`
   - **Build command**: `npm run build`
   - **Start command**: `npm run start`
4. Ensure the project folder is writable so `./data/scrollflow-db.json` persists users, sessions, favorites, newsletter emails, and Studio requests.

## Included Routes & APIs

- **Pages**: `/`, `/templates`, `/templates/[slug]`, `/free`, `/components`, `/shaders`, `/sections`, `/ui`, `/mcp`, `/ebook`, `/why-scrollflow`, `/faq`, `/contact`, `/login`, `/account`, `/terms`, `/privacy`
- **APIs**: `/api/catalog`, `/api/mcp`, `/api/auth/*`, `/api/favorites`, `/api/newsletter`, `/api/contact`, `/api/copy-event`

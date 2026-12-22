export interface FaqItem {
  question: string;
  answer: string;
}

export interface McpClientTab {
  id: string;
  label: string;
  intro: string;
  filename?: string;
  snippet: string;
  afterNote: string;
}

export interface EbookSpread {
  page: string;
  title: string;
  summary: string;
  accent: string;
  chapter: string;
}

export const MARQUEE_STACK = [
  "Next.js",
  "Tailwind",
  "Framer Motion",
  "GSAP",
  "Three.js",
  "WebGL",
  "Shaders",
  "Lenis",
  "React",
  "Vite",
];

export const WORKFLOW_STEPS = [
  {
    num: "01",
    title: "Pick a prompt",
    description:
      "Browse our library of scroll-driven templates, sections and 3D scenes. Filter by category, framework or vibe.",
  },
  {
    num: "02",
    title: "Paste into your AI",
    description:
      "Every prompt is engineered for Claude, Cursor and v0 — structured, specific, and free of AI tells.",
  },
  {
    num: "03",
    title: "Launch it live",
    description:
      "Production-ready Next.js output with real motion. Tweak the copy, deploy, and ship the same day.",
  },
];

export const WORKFLOW_STATS = [
  { value: "209", label: "Prompts in the library" },
  { value: "8", label: "Fresh drops weekly" },
  { value: "26,000+", label: "Builders shipping" },
  { value: "100%", label: "Personal & client use" },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: "What exactly do I get?",
    answer:
      "A growing library of prompts for scroll-driven websites, with new drops added regularly. Each one is engineered to paste straight into Claude, Cursor or v0 and produce production-ready React code — most build on Vite or Next.js App Router with fluid motion, WebGL shaders, and clean design tokens.",
  },
  {
    question: "Do I need to be a developer?",
    answer:
      "No. If you can copy a prompt and paste it into an AI tool, you can ship. Every template, component, shader, section, and UI screen also includes clean starter source code if you'd rather skip the generation step entirely.",
  },
  {
    question: "Which AI tools do the prompts work with?",
    answer:
      "All of them. Prompts are structured to be model-agnostic and tested against Claude, GPT, Gemini, and popular agentic editors like Cursor, Windsurf, and VS Code.",
  },
  {
    question: "Can I use these for client work?",
    answer:
      "Yes — every item in the library is licensed for personal and client use, with no limit on how many client sites you build. You just can't resell the raw templates or prompts themselves as a competing prompt library — see our Terms for the full license.",
  },
  {
    question: "How often do new prompts drop?",
    answer:
      "Fresh prompts land every Friday. The library grows continuously across templates, 3D scenes, interactive components, GPU shaders, page sections, and full app UI screens.",
  },
  {
    question: "Are the 3D scenes, shaders, and UI screens included?",
    answer:
      "Yes. Everything in the Scrolltide library — including the full 3D WebGL collection, 277 animated shader backgrounds, 159 interactive components, 41 modular sections, and 30 app UI screens — is open to preview, copy, and download right away.",
  },
  {
    question: "How does the Scrolltide MCP server work?",
    answer:
      "Connect Claude Code, Cursor, Codex, or VS Code directly to /api/mcp. Once connected, your AI agent can search the catalog, fetch full rebuild prompts, and inspect shader/component specs without manual copy-pasting.",
  },
  {
    question: "Can I customize fonts, colors, and layout after generating?",
    answer:
      "Completely. Every prompt separates visual tokens (colors, typography, radii, easing curves) from layout choreography, making it effortless to swap in your own brand palette, copy, and assets.",
  },
];

export const MCP_TABS: McpClientTab[] = [
  {
    id: "claude-code",
    label: "Claude Code",
    intro: "Open a terminal and run:",
    filename: "Terminal",
    snippet: "claude mcp add --transport http scrolltide https://your-domain.com/api/mcp",
    afterNote:
      "Then type /mcp inside Claude Code, pick scrolltide and choose Connect. Replace your-domain.com with your deployed host.",
  },
  {
    id: "cursor",
    label: "Cursor",
    intro: "Add this to your Cursor MCP config:",
    filename: "~/.cursor/mcp.json",
    snippet: `{
  "mcpServers": {
    "scrolltide": {
      "url": "https://your-domain.com/api/mcp"
    }
  }
}`,
    afterNote:
      "Save it, then press Connect next to scrolltide in Cursor's MCP settings.",
  },
  {
    id: "codex",
    label: "Codex",
    intro: "Open a terminal and run:",
    filename: "Terminal",
    snippet: "codex mcp add scrolltide -- npx -y mcp-remote https://your-domain.com/api/mcp",
    afterNote:
      "Restart Codex CLI and ask it to search Scrolltide for any hero, shader, or full landing page.",
  },
  {
    id: "vscode",
    label: "VS Code",
    intro: "Add this to your workspace:",
    filename: ".vscode/mcp.json",
    snippet: `{
  "servers": {
    "scrolltide": {
      "type": "http",
      "url": "https://your-domain.com/api/mcp"
    }
  }
}`,
    afterNote: "Press Start above the server in that file to connect.",
  },
  {
    id: "claude-app",
    label: "Claude app",
    intro: "In Claude, open Settings → Connectors → Add custom connector, and paste:",
    filename: "Connector URL",
    snippet: "https://your-domain.com/api/mcp",
    afterNote:
      "Once added, toggle Scrolltide on in any chat to search and pull rebuild prompts automatically.",
  },
  {
    id: "other",
    label: "Other",
    intro: "Any MCP client that supports remote HTTP JSON-RPC servers works. Give it this address:",
    filename: "HTTP Endpoint",
    snippet: "https://your-domain.com/api/mcp",
    afterNote:
      "Supports standard MCP initialize, tools/list, and tools/call (search_library, get_prompt, list_categories).",
  },
];

export const MCP_GOOD_TO_KNOW = [
  {
    title: "Checked on every request",
    body: "The endpoint returns structured, up-to-date prompts straight from your live catalog whenever your AI queries it.",
  },
  {
    title: "Fast local & hosted use",
    body: "Works out of the box both on localhost during development and on your Hostinger production domain.",
  },
  {
    title: "Read-only",
    body: "Scrolltide MCP only searches the library and returns verified rebuild prompts and starter code — it never modifies your account.",
  },
  {
    title: "Open library access",
    body: "Templates, 3D scenes, interactive components, shaders, sections, and UI screens are all searchable from one endpoint.",
  },
];

export const EBOOK_SPREADS: EbookSpread[] = [
  {
    page: "p3",
    title: "What's inside",
    chapter: "Chapter 01 · Orientation",
    accent: "#c0e03c",
    summary:
      "A visual map of the 31 chapters, 36 prompt sheets, and 4 full end-to-end builds — showing how layout rhythm, shaders, and scroll choreography lock together.",
  },
  {
    page: "p6",
    title: "The toolkit, and the cheaper path for each",
    chapter: "Chapter 02 · Tooling",
    accent: "#8bf3e6",
    summary:
      "Exact breakdown of model workflows, local dev setups, WebGL debugging inspectors, and lightweight open-source libraries that ship without bloat.",
  },
  {
    page: "p25",
    title: "The block that kills all four",
    chapter: "Chapter 04 · Anti-AI Tells",
    accent: "#46b7ff",
    summary:
      "Why default AI outputs look identical — and the single architectural prompt block that eliminates generic spacing, flat gradients, and robotic copy.",
  },
  {
    page: "p61",
    title: "Three boards, and why they are permanent",
    chapter: "Chapter 08 · Art Direction",
    accent: "#d6f8bc",
    summary:
      "How to anchor typography, motion curves, and surface texture onto three concise reference boards before writing your first component.",
  },
  {
    page: "p85",
    title: "Prompting an image model like a photographer",
    chapter: "Chapter 11 · Lighting & Lenses",
    accent: "#f5c28b",
    summary:
      "Directing focal length, key-light raking angles, and negative space so hero imagery integrates cleanly with oversized display typography.",
  },
  {
    page: "p97",
    title: "Taking the comp apart",
    chapter: "Chapter 13 · Deconstruction",
    accent: "#8bf3e6",
    summary:
      "Slicing any cinematic landing page into pinned viewport layers, scroll-progress ranges, and GPU-composited transforms.",
  },
  {
    page: "p121",
    title: "Two stills, one transition",
    chapter: "Chapter 16 · Scroll Choreography",
    accent: "#c0e03c",
    summary:
      "Bridging two static art frames with a single scrubbed camera move, opacity crossfade, and subtle scale ease.",
  },
  {
    page: "p241",
    title: "Twelve blades, one function",
    chapter: "Chapter 22 · Procedural Motion",
    accent: "#46b7ff",
    summary:
      "Generating organic radial apertures and kinetic UI arrays from one pure mathematical easing function.",
  },
  {
    page: "p273",
    title: "Three effects, one word",
    chapter: "Chapter 25 · Micro-Typography",
    accent: "#d6f8bc",
    summary:
      "Combining mask clip-paths, baseline skew, and letter-spacing relaxation to make a single display headline feel sculpted.",
  },
  {
    page: "p281",
    title: "The spectral ring",
    chapter: "Chapter 27 · Shaders & Glass",
    accent: "#8bf3e6",
    summary:
      "Writing clean GLSL chromatic aberration and conic border highlights that run smoothly at 60fps across laptops and mobile.",
  },
  {
    page: "p291",
    title: "Meridian",
    chapter: "Chapter 29 · Case Study",
    accent: "#f5c28b",
    summary:
      "Full dissection of a three-scene scroll narrative — timing sheets, fallback states, and responsive breakpoints.",
  },
  {
    page: "p296",
    title: "Four builds, end to end",
    chapter: "Chapter 31 · Complete Blueprints",
    accent: "#c0e03c",
    summary:
      "Four complete production walkthroughs from blank directory to live deployment, with every prompt sheet printed verbatim.",
  },
];

export const EBOOK_FAQS: FaqItem[] = [
  {
    question: "01 Do I need to know how to code?",
    answer:
      "No prior coding background is required. The book teaches you how to direct AI coding tools using structured visual vocabulary, layout specs, and motion timing sheets so you get studio-grade output on the first pass.",
  },
  {
    question: "02 The models will change. Does the book go out of date?",
    answer:
      "Never. Rather than relying on fragile model tricks, every chapter teaches enduring fundamentals: visual hierarchy, easing physics, scroll-scrub architecture, lighting, and how to specify precision design tokens.",
  },
  {
    question: "03 What tools are used in the walkthroughs?",
    answer:
      "Every walkthrough uses standard, open web technologies — Next.js, React, CSS custom properties, Canvas/WebGL, and any modern AI assistant (Claude, Cursor, Codex, or Gemini).",
  },
  {
    question: "04 How is this different from the template library?",
    answer:
      "The library gives you ready-to-copy prompts and starter source code to ship immediately. Prompt to Motion teaches the craft behind how those prompts are engineered so you can invent original sites from scratch.",
  },
  {
    question: "05 Do I need a powerful machine?",
    answer:
      "No. Every shader, scroll transition, and 3D scene in the book is tuned for everyday laptops and mobile browsers, with GPU-friendly budgets and clean reduced-motion fallbacks.",
  },
  {
    question: "06 What do I get, and how?",
    answer:
      "You get all 374 pages across 31 chapters, 36 printable prompt sheets, and 4 end-to-end build blueprints — ready to browse online or download as a clean Markdown/text companion guide right from this page.",
  },
];

export const WHY_CLAUDE_STEPS = [
  "1 make the hero taller",
  "2 no, less purple gradient",
  "3 why did it put 3 generic icon cards",
  "4 remove the pulsing badge above the title",
  "5 make the font heavier and tighter",
  "6 add smooth scroll animation",
  "7 the animation jitters on mobile",
  "8 fix the navbar overlap",
  "9 make the dark background actually dark",
  "10 the shader broke the layout",
  "11 bring back the hero from version 4",
  "12 why did it rewrite the footer",
  "13 center the buttons properly",
  "14 add a subtle grain texture",
  "15 not that strong, lower opacity",
  "16 the cards lost their hover glow",
  "17 make the modal scrollable",
  "18 fix the TypeScript error on build",
  "19 this still looks like a template",
  "20 actually, start again",
];

export const WHY_FAQS: FaqItem[] = [
  {
    question: "Can I use what I build for client work?",
    answer:
      "Yes. Everything in Scrolltide is licensed for personal and client use with no cap on how many sites you build. What you cannot do is resell the raw prompts or templates themselves as a competing library — the Terms have the exact wording.",
  },
  {
    question: "Why does a structured prompt beat freeform chatting?",
    answer:
      "A vague prompt forces the model to guess typography, rhythm, spacing, contrast, and motion physics all at once — which collapses toward generic defaults. A Scrolltide prompt locks the exact tokens, scroll curves, and visual hierarchy up front.",
  },
  {
    question: "Does it work with my existing codebase?",
    answer:
      "Yes. Use full templates when starting fresh, or grab individual components, GPU shaders, sections, and UI screens to drop directly into an existing React or Next.js project.",
  },
];

import { NextResponse } from "next/server";
import {
  ALL_CATALOG_ITEMS,
  CATEGORY_FILTERS,
  getCatalogByKind,
  type CatalogKind,
} from "@/data/catalog";
import { readWalkInDocs, readWalkInPrompt } from "@/data/walkIn";
import { readCinematicDocs, readCinematicPrompt } from "@/data/cinematicScroll";
import { readThreeDDocs, readThreeDPrompt } from "@/data/threeDBuilder";

const SERVER_INFO = {
  name: "scrollflow-mcp",
  version: "1.3.0",
};

const MCP_TOOLS = [
  {
    name: "search_library",
    description:
      "Search ScrollFlow templates (including 3D Website Builder, Cinematic Scroll & Walk-In Skill sites), interactive components, GPU shaders, page sections, and UI app screens.",
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Search keywords (e.g. '3d-builder', 'cinematic-scroll', 'walk-in', 'glass', 'footer', 'dashboard')",
        },
        kind: {
          type: "string",
          enum: ["templates", "components", "shaders", "sections", "ui"],
          description: "Optional library section filter",
        },
        limit: {
          type: "number",
          description: "Maximum number of results (default 6, max 20)",
        },
      },
    },
  },
  {
    name: "get_prompt",
    description:
      "Fetch the full AI rebuild prompt (including verbatim 7KB-40KB 3D Builder, Walk-In & Cinematic Scroll prompts) and starter React/Next.js source code for any ScrollFlow item.",
    inputSchema: {
      type: "object",
      required: ["slug"],
      properties: {
        slug: {
          type: "string",
          description: "Item slug (e.g. 'big-wave-rider', 'hot-sauce', 'burger-stack', 'climbing-gym', 'bakery-tour')",
        },
      },
    },
  },
  {
    name: "get_walk_in_skill",
    description:
      "Return the bundled Motionsites-AI Walk-In Skill instructions (SKILL.md, scrub.md, media.md).",
    inputSchema: {
      type: "object",
      properties: {
        doc: {
          type: "string",
          enum: ["skill", "scrub", "media"],
          description: "Which Walk-In reference document to retrieve (default: skill)",
        },
      },
    },
  },
  {
    name: "get_cinematic_scroll_skill",
    description:
      "Return the bundled Motionsites-AI Cinematic Scroll instructions and engine (SKILL.md, craft.md, media.md, scrub.js).",
    inputSchema: {
      type: "object",
      properties: {
        doc: {
          type: "string",
          enum: ["skill", "craft", "media", "scrub"],
          description: "Which Cinematic Scroll document or script to retrieve (default: skill)",
        },
      },
    },
  },
  {
    name: "get_3d_builder_skill",
    description:
      "Return the bundled Motionsites-AI 3D Website Builder instructions and engine (SKILL.md, craft.md, models.md, stage.js).",
    inputSchema: {
      type: "object",
      properties: {
        doc: {
          type: "string",
          enum: ["skill", "craft", "models", "stage"],
          description: "Which 3D Website Builder document or script to retrieve (default: skill)",
        },
      },
    },
  },
  {
    name: "list_categories",
    description: "List all available ScrollFlow library kinds and category filters.",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
];

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, Mcp-Session-Id",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET() {
  return NextResponse.json(
    {
      server: SERVER_INFO,
      protocol: "MCP JSON-RPC 2.0 over HTTP",
      tools: MCP_TOOLS.map((t) => t.name),
      totalItems: ALL_CATALOG_ITEMS.length,
    },
    { headers: CORS_HEADERS }
  );
}

function jsonResponse(payload: unknown, status = 200) {
  return NextResponse.json(payload, { status, headers: CORS_HEADERS });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const id = body.id ?? null;
    const method = String(body.method ?? "");
    const params = body.params ?? {};

    if (method === "initialize") {
      return jsonResponse({
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: "2024-11-05",
          capabilities: { tools: {} },
          serverInfo: SERVER_INFO,
        },
      });
    }

    if (method === "notifications/initialized") {
      return jsonResponse({ jsonrpc: "2.0", id, result: {} });
    }

    if (method === "tools/list") {
      return jsonResponse({
        jsonrpc: "2.0",
        id,
        result: { tools: MCP_TOOLS },
      });
    }

    if (method === "tools/call") {
      const toolName = String(params.name ?? "");
      const args = (params.arguments ?? {}) as Record<string, unknown>;

      if (toolName === "list_categories") {
        return jsonResponse({
          jsonrpc: "2.0",
          id,
          result: {
            content: [
              {
                type: "text",
                text: JSON.stringify(CATEGORY_FILTERS, null, 2),
              },
            ],
          },
        });
      }

      if (toolName === "get_walk_in_skill") {
        const docs = readWalkInDocs();
        const which = String(args.doc ?? "skill");
        const text =
          which === "scrub"
            ? docs.scrubMd
            : which === "media"
              ? docs.mediaMd
              : docs.skillMd;
        return jsonResponse({
          jsonrpc: "2.0",
          id,
          result: {
            content: [{ type: "text", text }],
          },
        });
      }

      if (toolName === "get_cinematic_scroll_skill") {
        const docs = readCinematicDocs();
        const which = String(args.doc ?? "skill");
        const text =
          which === "craft"
            ? docs.craftMd
            : which === "media"
              ? docs.mediaMd
              : which === "scrub"
                ? docs.scrubJs
                : docs.skillMd;
        return jsonResponse({
          jsonrpc: "2.0",
          id,
          result: {
            content: [{ type: "text", text }],
          },
        });
      }

      if (toolName === "get_3d_builder_skill") {
        const docs = readThreeDDocs();
        const which = String(args.doc ?? "skill");
        const text =
          which === "craft"
            ? docs.craftMd
            : which === "models"
              ? docs.modelsMd
              : which === "stage"
                ? docs.stageJs
                : docs.skillMd;
        return jsonResponse({
          jsonrpc: "2.0",
          id,
          result: {
            content: [{ type: "text", text }],
          },
        });
      }

      if (toolName === "search_library") {
        const q = String(args.query ?? "").trim().toLowerCase();
        const kind = args.kind as CatalogKind | undefined;
        const limit = Math.min(Math.max(Number(args.limit ?? 6), 1), 20);

        let pool = kind ? getCatalogByKind(kind) : ALL_CATALOG_ITEMS;
        if (q) {
          const terms = q.split(/\s+/).filter(Boolean);
          pool = pool.filter((item) => {
            const haystack = `${item.title} ${item.category} ${item.kind} ${item.description} ${item.tags.join(" ")}`.toLowerCase();
            return terms.every((term) => haystack.includes(term));
          });
        }

        const results = pool.slice(0, limit).map((i) => ({
          id: i.id,
          slug: i.slug,
          kind: i.kind,
          title: i.title,
          category: i.category,
          description: i.description,
          githubUrl: i.githubUrl,
          tags: i.tags,
        }));

        return jsonResponse({
          jsonrpc: "2.0",
          id,
          result: {
            content: [
              {
                type: "text",
                text: JSON.stringify(
                  { count: results.length, results },
                  null,
                  2
                ),
              },
            ],
          },
        });
      }

      if (toolName === "get_prompt") {
        const slug = String(args.slug ?? "").trim().toLowerCase();
        const found = ALL_CATALOG_ITEMS.find(
          (i) => i.slug.toLowerCase() === slug || i.id.toLowerCase() === slug
        );
        if (!found) {
          return jsonResponse({
            jsonrpc: "2.0",
            id,
            result: {
              isError: true,
              content: [{ type: "text", text: `No item found for slug "${slug}".` }],
            },
          });
        }

        const fullPrompt = found.isWalkIn
          ? readWalkInPrompt(found.slug) || found.prompt
          : found.isCinematic
            ? readCinematicPrompt(found.slug) || found.prompt
            : found.is3DBuilder
              ? readThreeDPrompt(found.slug) || found.prompt
              : found.prompt;

        return jsonResponse({
          jsonrpc: "2.0",
          id,
          result: {
            content: [
              {
                type: "text",
                text: JSON.stringify(
                  {
                    title: found.title,
                    slug: found.slug,
                    kind: found.kind,
                    category: found.category,
                    githubUrl: found.githubUrl,
                    tags: found.tags,
                    prompt: fullPrompt,
                    sourceCode: found.sourceCode,
                  },
                  null,
                  2
                ),
              },
            ],
          },
        });
      }

      return jsonResponse(
        {
          jsonrpc: "2.0",
          id,
          error: { code: -32601, message: `Unknown tool: ${toolName}` },
        },
        400
      );
    }

    return jsonResponse(
      {
        jsonrpc: "2.0",
        id,
        error: { code: -32601, message: `Unsupported method: ${method}` },
      },
      400
    );
  } catch {
    return jsonResponse(
      {
        jsonrpc: "2.0",
        id: null,
        error: { code: -32700, message: "Parse error" },
      },
      400
    );
  }
}

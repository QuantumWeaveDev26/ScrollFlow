import { reviewPlan } from "@/lib/reviewPlan";
import { poll, queueDraft } from "@/lib/draftQueue";
import { studioAllowed, takeSlot } from "@/lib/studioAccess";
const fields =
  "name, layout (orbit for animated tech, editorial for elegant, grid for stores, center for minimal), label (use the business category), headline, intro, button, services (section title), service1, detail1, service2, detail2, service3, detail3, aboutTitle, story, question1, answer1, question2, answer2, closing, art (choose loaf for bakeries, flower for organic brands, wave for creative businesses or orbit for technology), palette (integer: 0 dark mint, 1 amber, 2 green, 3 violet, 4 white), accent (optional hex color)";
const keys =
  "name layout label headline intro button services service1 detail1 service2 detail2 service3 detail3 aboutTitle story question1 answer1 question2 answer2 closing art palette accent".split(
    " ",
  );
const properties = Object.fromEntries(
  keys.map((key) => [
    key,
    key === "art"
      ? { type: "string", enum: ["loaf", "flower", "wave", "orbit"] }
      : key === "palette"
        ? { type: "integer", enum: [0, 1, 2, 3, 4] }
        : key === "layout"
          ? { type: "string", enum: ["orbit", "grid", "center", "editorial"] }
          : { type: "string" },
  ]),
);
export async function POST(req: Request) {
  const key = process.env.SCROLLFLOW_AI_KEY;
  const fail = (error: string, status: number) =>
    Response.json({ error }, { status });
  if (!key) return fail("Start the local AI studio using start-ai.ps1.", 503);
  if (!studioAllowed(req)) return fail("Unrecognized studio origin.", 403);

  if (Number(req.headers.get("content-length")) > 32000)
    return fail("Brief is too long.", 413);
  const raw = await req.text();
  if (raw.length > 16000) return fail("Shorten the brief or project.", 413);
  const input = await Promise.resolve()
    .then(() => JSON.parse(raw))
    .catch(() => null);
  if (typeof input?.ticket === "string")
    return poll(input.ticket, input.cancel === true);
  if (!takeSlot("ai", 12))
    return fail("Generation limit reached. Retry in a minute.", 429);
  if (
    typeof input?.prompt !== "string" ||
    !input.prompt.trim() ||
    input.prompt.length > 2000
  )
    return fail("Enter a brief up to 2000 characters.", 400);
  const media = input.mediaOnly === true;
  const copyOnly = input.copyOnly === true;
  const copyKeys =
    "name label headline intro button secondary services service1 detail1 service2 detail2 service3 detail3 closing".split(
      " ",
    );
  const fixed: Record<string, string> = {};
  if (copyOnly && !input.existing) {
    for (const [field, value] of [
      ["name", input.brand],
      ["headline", input.headline],
      ["button", input.button],
    ] as const) {
      if (typeof value === "string" && value.trim() && value.length <= 120)
        fixed[field] = value.trim();
    }
  }
  const scopes: Record<string, string[]> = {
    intro: ["label", "headline", "intro", "button", "secondary"],
    services: copyKeys.slice(6, 13),
    closing: ["closing"],
  };
  const limited =
    copyOnly &&
    typeof input.scope === "string" &&
    Object.hasOwn(scopes, input.scope);
  // Keep explicit language and wording requests on the full generation path.
  const simpleEnglish =
    !limited &&
    !input.current &&
    !input.existing &&
    /^[\x20-\x7e\r\n\t]+$/.test(input.prompt) &&
    /\b(?:a website|website for|our|we|with|an? [a-z]+ business)\b/i.test(
      input.prompt,
    ) &&
    !/\b(?:translate|language|write|in [a-z]+ language|heading|button|cta|wording|section|label|exact|named|call to action|spanish|french|portuguese|german|italian|hindi|kannada|tamil|telugu|arabic|chinese|japanese|korean)\b/i.test(
      input.prompt,
    );
  if (simpleEnglish) {
    fixed.services = "What we offer";
    fixed.closing = "Get in touch";
    if (copyOnly) fixed.secondary = "Explore more";
    else fixed.aboutTitle = "Our story";
  }
  // When the user supplied three short offerings, keep them verbatim.
  const list =
    simpleEnglish &&
    input.prompt.match(
      /\b(?:offering|selling|services:|products:|(?:shop|store|bakery|restaurant|cafe|salon|studio|agency|clinic|business|company|firm) with) +([a-z][a-z -]{1,35}), +([a-z][a-z -]{1,35}),? +and +([a-z][a-z -]{1,35})(?:[.!\n]|$)/i,
    );
  if (
    list &&
    list
      .slice(1)
      .every(
        (v: string) =>
          v.trim().split(/\s+/).length <= 4 &&
          !/\b(?:and|for|to|with|in|at|by|from|on|using|no|not|without|or|effects?|pages?|animations?|dark|light|backgrounds?|colors?|colours?|fonts?|red|blue|green|black|white|layout|images?|videos?|galleries|gallery|menus?|contact|forms?|scrolling|scroll|about|pricing|hero|home|testimonials?|faq|login|sign up|dashboard|buttons?)\b/i.test(
            v,
          ),
      )
  ) {
    list
      .slice(1)
      .forEach(
        (v: string, i: number) =>
          (fixed["service" + (i + 1)] =
            v.trim()[0].toUpperCase() + v.trim().slice(1)),
      );
  }
  if (simpleEnglish) {
    const name = input.prompt.match(
      /^(?:create|build|make) (?:a |an )?(?:[a-z]+ )?website (?:for|named) ([A-Z][\w& -]{1,55}), /i,
    );
    if (name && /^[A-Z]/.test(name[1]) && !fixed.name)
      fixed.name = name[1].trim();
    if (/\benquir(?:e|ies)\b/i.test(input.prompt) && !fixed.button)
      fixed.button = "Enquire now";
    // Use confirmed details for routine FAQs, leaving custom FAQ briefs to the model.
    if (
      !copyOnly &&
      fixed.service1 &&
      fixed.button &&
      !/faq|questions?|app|dashboard/i.test(input.prompt)
    ) {
      fixed.question1 = "What do you offer?";
      fixed.answer1 =
        [fixed.service1, fixed.service2, fixed.service3].join(", ") + ".";
      fixed.question2 = "How can I make an enquiry?";
      fixed.answer2 =
        "Select Enquire now and tell us what you’re interested in.";
    }
  }
  const compact =
    copyOnly &&
    !media &&
    !limited &&
    !input.current &&
    !input.existing &&
    fixed.service1 &&
    fixed.name;
  if (compact) {
    const category = input.prompt.match(
      /\b(shop|store|bakery|restaurant|cafe|salon|studio|agency|clinic|business|company|firm) with\b/i,
    )?.[1];
    if (category) fixed.label = category[0].toUpperCase() + category.slice(1);
    fixed.intro =
      [fixed.service1, fixed.service2, "and " + fixed.service3].join(", ") +
      ".";
  }
  const requested = (limited ? scopes[input.scope] : copyKeys).filter(
    (k: string) => !(k in fixed),
  );
  const edit = !!input.current;
  if (
    edit &&
    input.prompt
      .trim()
      .split(/[;\n]+/)
      .every((line: string) =>
        /^(?:(?:products|prices|menu|shop|form)\s*:.*|(?:remove|hide|delete|show|restore|add) (?:the )?(about|faq|shop|services)(?: page)?\.?|(?:use )?(?:grid|orbit|editorial|center) layout)$/i.test(
          line.trim(),
        ),
      )
  )
    return Response.json({ plan: {} });
  const exact =
    edit &&
    input.prompt
      .trim()
      .match(
        /^(?:change|set|update) (?:only )?(?:the )?(?:hero )?(headline|intro|button|closing|story|about title) to (?:exactly )?(.{1,120})$/i,
      );
  if (exact)
    return Response.json({
      plan: {
        [exact[1].toLowerCase() === "about title"
          ? "aboutTitle"
          : exact[1].toLowerCase()]: exact[2].replace(/^["“]|["”]$/g, ""),
      },
    });
  const app =
    /\b(app|application|dashboard|crm|manager|tracker|kanban|inventory|planner|todo)\b/i.test(
      input.prompt,
    );
  const visual =
    !edit ||
    /\b(redesign|art|media|image|graphic|illustration|artwork|animation|scene)\b/i.test(
      input.prompt,
    );
  const extras = {
    ...(app
      ? {
          appTitle: { type: "string" },
          columns: {
            type: "array",
            minItems: 3,
            maxItems: 6,
            items: { type: "string" },
          },
        }
      : {}),
    ...(visual
      ? {
          scene: {
            type: "object",
            properties: {
              sky: {
                type: "string",
                enum: [
                  "sunrise",
                  "lagoon",
                  "twilight",
                  "midnight",
                  "orchid",
                  "forest",
                  "sand",
                ],
              },
              elements: {
                type: "array",
                minItems: 4,
                maxItems: 6,
                items: {
                  type: "string",
                  enum: [
                    "sun",
                    "moon",
                    "star",
                    "cloud",
                    "ridge",
                    "wave",
                    "tree",
                    "tower",
                    "planet",
                    "leaf",
                    "ring",
                    "petal",
                    "arch",
                    "diamond",
                  ],
                },
              },
            },
            required: ["sky", "elements"],
            additionalProperties: false,
          },
        }
      : {}),
  };
  const instructions =
    (app
      ? " Include appTitle and columns, an array of short field labels for the record type being managed. Do not include status, passwords or private credentials."
      : "") +
    (visual
      ? " Compose an original layered poster for this brand in scene. Choose sky and 4 to 6 complementary shape names in elements from background to foreground. Start with a focal shape in the upper right of the canvas. Use coherent landscape or abstract shapes."
      : "");
  const system =
    "You design compelling multi-page websites. Return only one JSON object. Allowed fields: " +
    fields +
    instructions +
    ". Use the JSON schema types. No HTML. Use concrete, concise copy in the requested language. Never output field instructions or placeholders. No claims about origin, customer counts, dates, event schedules or history unless supplied. Never invent reviews, metrics, prices, dates, delivery timelines, guarantees, availability or contact details. Answer FAQs using only supplied facts. " +
    (edit
      ? "Return ONLY changed fields. Preserve everything else. For service or FAQ edits return the complete group."
      : "Write ALL required fields. Keep headline under 9 words, story under 18 words and other values under 9 words. Use distinct, specific service names.");
  const shortBrief =
    !media &&
    fixed.service1 &&
    fixed.name &&
    !edit &&
    !app &&
    (copyOnly || fixed.question1);
  const generate = async (abort: AbortSignal) => {
    try {
      const signal = AbortSignal.any([abort, AbortSignal.timeout(180000)]);
      let issues: string[] = [];
      for (let attempt = 0; attempt < 2; attempt++) {
        const res = await fetch(
          (process.env.STUDIO_MODEL_URL || "http://127.0.0.1:18479") +
            "/v1/chat/completions",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: "Bearer " + key,
            },
            signal,
            body: JSON.stringify({
              model: "local",
              temperature: attempt ? 0.2 : 0.42,
              max_tokens: 1450,
              response_format: {
                type: "json_object",
                schema: {
                  type: "object",
                  properties: media
                    ? {
                        object: {
                          type: "string",
                          enum: ["jar", "bottle", "can"],
                        },
                        tone: {
                          type: "string",
                          enum: ["cream", "mint", "rose", "sky", "slate"],
                        },
                      }
                    : copyOnly
                      ? Object.fromEntries(
                          requested.map((k) => [k, { type: "string" }]),
                        )
                      : {
                          ...Object.fromEntries(
                            Object.entries(properties).filter(
                              ([k]) => !(k in fixed),
                            ),
                          ),
                          ...extras,
                        },
                  required: media
                    ? ["object", "tone"]
                    : copyOnly
                      ? requested
                      : [
                          ...(edit
                            ? []
                            : keys.slice(0, -1).filter((k) => !(k in fixed))),
                          ...Object.keys(extras),
                        ],
                  additionalProperties: false,
                },
              },
              messages: [
                ...(issues.length
                  ? [
                      {
                        role: "system",
                        content:
                          "Correct the following fields: " +
                          issues.join(", ") +
                          ". Write customer-facing copy, not instructions. Avoid repeated text, invented figures, and placeholders. Give direct FAQ answers.",
                      },
                    ]
                  : []),
                {
                  role: "system",
                  content: compact
                    ? "Write compact JSON. A short, specific headline if requested. For detail1, detail2 and detail3 describe the corresponding offer in 4-7 words each. No invented facts, claims, prices or contacts."
                    : shortBrief
                      ? "Concise website JSON in English. Use supplied facts only. One vivid headline, a short intro, one distinct 5-word description for each supplied service in order. No invented prices, claims, contacts or reviews. " +
                        (copyOnly
                          ? ""
                          : "Story under 16 words. Choose a matching layout, art, palette and a sky with four shapes.")
                      : media
                        ? "Choose the most suitable product container and complementary photography background for this business. Return object and tone only."
                        : copyOnly
                          ? (input.existing
                              ? "Follow the edit request using the provided existing text. Preserve all unrelated content. Translate all copy when asked. "
                              : "") +
                            (limited
                              ? "Rewrite only " +
                                requested.join(", ") +
                                " as concise website copy in the requested language. Return one JSON object. Preserve supplied facts. No invented claims or offers."
                              : "Write only website copy for the business in the brief. Use their language. Return JSON with name (brand), label (category), headline (up to 7 words), intro (one sentence), button (short contact action), secondary (short link to highlights), services (section heading), three distinct service titles with matching detail sentences, and closing (contact heading). Do not invent prices, contact details, metrics, reviews or guarantees. Use 1-3 words per title and 5-8 words per sentence.")
                          : system,
                },
                {
                  role: "user",
                  content: compact
                    ? JSON.stringify({
                        brief: input.prompt,
                        brand: fixed.name,
                        offers: [
                          fixed.service1,
                          fixed.service2,
                          fixed.service3,
                        ],
                      })
                    : fixed.service1
                      ? JSON.stringify({
                          ...input,
                          supplied: fixed,
                          instruction:
                            "Write detail1 about service1, detail2 about service2 and detail3 about service3. Each is a distinct short descriptive sentence, never a heading or button.",
                        })
                      : raw,
                },
              ],
            }),
          },
        );
        if (!res.ok)
          return fail(
            "Model busy or project too large. Try a shorter brief.",
            503,
          );
        const content = (await res.json()).choices[0].message.content;
        try {
          const plan = JSON.parse(content);
          if (media && plan.object && plan.tone)
            return Response.json({
              plan: { object: plan.object, tone: plan.tone },
            });
          Object.assign(plan, fixed);
          if (!media && !edit && !input.existing && !limited) {
            issues = reviewPlan(plan, fixed, input.prompt, simpleEnglish);
            if (issues.length) continue;
          }
          if (!copyOnly && visual && Array.isArray(plan?.scene?.elements)) {
            // Decode compact model choices into the existing editable scene format.
            const layers = [
              [69, 27, 22, "bright"],
              [25, 23, 12, "light"],
              [48, 73, 60, "deep"],
              [24, 69, 32, "soft"],
              [77, 67, 30, "bright"],
              [43, 40, 9, "light"],
              [60, 85, 25, "deep"],
            ];
            plan.scene.elements = plan.scene.elements.map(
              (shape: string, i: number) => {
                if (typeof shape !== "string") return shape;
                const [x, y, size, tone] = layers[i];
                if (shape === "wave" || shape === "ridge")
                  return { shape, x: 50, y: 70 + i * 3, size: 65, tone };
                return { shape, x, y, size, tone };
              },
            );
          }
          if (
            plan &&
            Object.keys(plan).length &&
            ((limited &&
              requested.every(
                (k: string) => typeof plan[k] === "string" && plan[k].trim(),
              )) ||
              edit ||
              ["name", "headline", "intro", "service1"].every(
                (k) => typeof plan[k] === "string" && plan[k].trim(),
              ))
          )
            return Response.json({ plan });
        } catch {}
      }
      return fail("The model produced an incomplete design. Try again.", 422);
    } catch {
      return fail(
        "Generation timed out or the model is offline. Retry shortly.",
        503,
      );
    }
  };
  return copyOnly && input.background === true
    ? queueDraft(generate)
    : generate(req.signal);
}

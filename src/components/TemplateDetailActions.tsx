"use client";
import { command, editable } from "@/lib/siteTools";
import { useEffect, useRef, useState } from "react";
import type { CatalogItem } from "@/data/catalog";
import { templateSite, type Copy } from "@/lib/templateSite";
import { useAuth } from "./AuthProvider";
import { Releases } from "./Releases";
import {
  bindings,
  originalCopy,
  renderOriginal,
  type Original,
} from "@/lib/original";

const labels: Copy = {
  brandTitle: "Brand name",
  headline: "Main headline",
  eyebrow: "Short label above the headline",
  subtitle: "Introduction",
  primaryCta: "Primary button",
  secondaryCta: "Secondary button",
  contactEmail: "Contact email",
  services: "Section heading",
  service1: "First title",
  detail1: "First description",
  service2: "Second title",
  detail2: "Second description",
  service3: "Third title",
  detail3: "Third description",
  closing: "Closing headline",
  bgColor: "Background",
  accentColor: "Accent",
  accentSecondary: "Secondary accent",
};
import { mergeCopy, inspectLayout } from "@/lib/autoDraft";
export function TemplateDetailActions({
  item,
  verbatimPrompt,
  source,
}: {
  item: CatalogItem;
  source?: Original;
  verbatimPrompt?: string | null;
}) {
  const { favorites, toggleFavorite, user, loading } = useAuth();
  const [copy, setCopy] = useState(() => originalCopy(item, source));
  const [locked, keep] = useState<string[]>([]);
  const [history, past] = useState<Copy[]>([]),
    [future, ahead] = useState<Copy[]>([]);
  const [picking, pick] = useState(false),
    [request, ask] = useState(""),
    [scope, target] = useState("all");
  const dragged = useRef(0),
    last = useRef({ key: "", time: 0 });
  const preview = useRef<HTMLIFrameElement>(null);
  function update(next: Copy, key = "") {
    if (
      !key ||
      key !== last.current.key ||
      Date.now() - last.current.time > 900
    )
      past((h) => [...h.slice(-29), copy]);
    last.current = { key, time: Date.now() };
    ahead([]);
    setCopy(next);
    release(undefined);
    notify("");
  }
  function move(from: number, to: number) {
    if (!from || from === to) return;
    const order = [1, 2, 3];
    order.splice(to - 1, 0, ...order.splice(from - 1, 1));
    const next = { ...copy };
    order.forEach((v, i) => {
      for (const k of ["service", "detail"]) next[k + (i + 1)] = copy[k + v];
    });
    update(next);
    dragged.current = 0;
  }
  type Target = { key: string; x: number; y: number; w: number; h: number };
  const [rects, place] = useState<Target[]>([]);
  function editField(key: string) {
    if (!Object.hasOwn(labels, key)) return;
    const input = document.getElementById(
      "site-" + key,
    ) as HTMLInputElement | null;
    input?.closest("details")?.setAttribute("open", "");
    input?.scrollIntoView({ block: "center" });
    input?.focus();
    input?.select();
  }
  useEffect(() => {
    if (!picking) return;
    function select(e: MessageEvent) {
      if (e.source !== preview.current?.contentWindow) return;
      if (e.data?.kind === "sf-select") editField(e.data.key);
      if (e.data?.kind === "sf-fields" && Array.isArray(e.data.fields)) {
        place(
          e.data.fields
            .slice(0, 40)
            .filter(
              (r: Target) =>
                r &&
                Object.hasOwn(labels, r.key) &&
                [r.x, r.y, r.w, r.h].every(Number.isFinite),
            ),
        );
      }
    }
    window.addEventListener("message", select);
    return () => window.removeEventListener("message", select);
  }, [picking]);
  async function photo(file?: File) {
    if (!file) return;
    try {
      if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 8000000)
        throw Error();
      const image = await createImageBitmap(file);
      if (image.width > image.height * 5 || image.height > image.width * 5) {
        image.close();
        throw Error();
      }
      const canvas = document.createElement("canvas"),
        scale = Math.min(1, 480 / Math.max(image.width, image.height));
      canvas.width = Math.max(1, image.width * scale);
      canvas.height = Math.max(1, image.height * scale);
      canvas
        .getContext("2d")!
        .drawImage(image, 0, 0, canvas.width, canvas.height);
      image.close();
      for (const q of [0.84, 0.65, 0.45, 0.28, 0.14]) {
        const src = canvas.toDataURL("image/webp", q);
        if (src.length <= 15500) {
          update({ ...copy, photo: src });
          return;
        }
      }
      throw Error();
    } catch {
      notify("Try a smaller JPG, PNG or WebP photo under 8 MB.");
    }
  }
  const [photography, enablePhotography] = useState(false);
  useEffect(() => {
    if (!user || source || item.slug === "sprig") return;
    const controller = new AbortController();
    fetch("/api/product-photo", { signal: controller.signal })
      .then((r) => r.json())
      .then((data) => {
        if (!controller.signal.aborted)
          enablePhotography(data.enabled === true);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [user, source, item.slug]);
  async function generatePhoto() {
    lock(true);
    notify("Creating your product photo…");
    try {
      const r = await fetch("/api/product-photo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: artPrompt.trim() }),
      });
      const result = await r.json();
      if (!r.ok) throw Error(result.error);
      if (currentCopy.current !== copy) {
        notify("Your design changed. The previous photo was kept.");
        return;
      }
      update({ ...copy, photo: result.photo });
    } catch (e) {
      notify(e instanceof Error ? e.message : "Photo generation failed.");
    } finally {
      lock(false);
    }
  }
  const [artPrompt, describeArt] = useState("");
  const currentCopy = useRef(copy);
  currentCopy.current = copy;
  async function makeArt() {
    lock(true);
    notify("Designing a branded product image…");
    try {
      const { productArt } = await import("@/lib/productArt");
      const photo = await productArt(
        copy.brandTitle,
        artPrompt.trim() || brief || copy.headline,
        copy.accentColor,
      );
      if (currentCopy.current !== copy) {
        notify("Your design changed. Generate the image again.");
        return;
      }
      update({ ...copy, photo });
    } catch (e) {
      notify(e instanceof Error ? e.message : "Could not render this product.");
    } finally {
      lock(false);
    }
  }
  const [brief, write] = useState("");
  const [note, notify] = useState("");
  const [busy, lock] = useState(false);
  const [mobile, size] = useState(false);
  const [latest, release] = useState<string>();
  const [expanded, expand] = useState(false);
  type Choice = { slug: string; title: string; copy: Copy };
  const [choices, choose] = useState<Choice[]>([]);
  const [draftKey, track] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const id = new URLSearchParams(location.search).get("edit");
    if (!id) {
      const key = new URLSearchParams(location.search).get("draft");
      if (!key) return;
      const handle = requestAnimationFrame(() => {
        try {
          const draft = JSON.parse(
            sessionStorage.getItem("sf-draft:" + key) || "null",
          );
          if (draft?.slug !== item.slug) throw Error();
          setCopy({ ...originalCopy(item, source), ...draft.copy });
          write(draft.brief);
          keep(draft.locked || []);
          choose(draft.choices || []);
          track(key);
          if (draft.checked === 0 && !draft.step) {
            notify(
              "Starter design loaded. Replace the sample copy and check your contact details before publishing.",
            );
            return;
          }
          if (draft.step) {
            notify(
              draft.step === "build"
                ? "Your edits are here. Review your details, then continue to publishing."
                : "Your edits are here. Choose Save draft to keep them in your account.",
            );
            return;
          }
          notify(
            source
              ? "Original motion loaded. Review the text and scroll through the scene before publishing."
              : "Selected " +
                  item.title +
                  " after checking " +
                  draft.checked +
                  " layout(s) at three widths. Review the copy before publishing.",
          );
        } catch {
          notify(
            "This draft is unavailable in this tab. Open your saved draft or start again.",
          );
        }
      });
      return () => cancelAnimationFrame(handle);
    }
    let stopped = false;
    fetch("/api/custom-templates?id=" + encodeURIComponent(id))
      .then((r) => r.json())
      .then(({ edit }) => {
        if (stopped || !edit || edit.templateSlug !== item.slug) return;
        const saved = edit.templateCopy || edit;
        const content = originalCopy(item, source);
        for (const key of [
          ...Object.keys(content),
          "photo",
          "whatsapp",
          "enquiries",
          "speed",
        ])
          if (typeof saved[key] === "string") content[key] = saved[key];
        setCopy(content);
        keep(edit.templateLocks || []);
        write(edit.customNotes || "");
      })
      .catch(() => notify("Could not reload this draft."));
    return () => {
      stopped = true;
    };
  }, [item, source]);
  useEffect(() => {
    if (!draftKey) return;
    try {
      const key = "sf-draft:" + draftKey;
      const saved = JSON.parse(sessionStorage.getItem(key) || "null");
      if (saved?.slug === item.slug)
        sessionStorage.setItem(
          key,
          JSON.stringify({ ...saved, copy, brief, locked }),
        );
    } catch {
      notify(
        "This tab couldn’t save your edits. Download a copy before leaving.",
      );
    }
  }, [draftKey, copy, brief, locked, item.slug]);
  function openDraft(step?: "save" | "build", design?: Choice) {
    try {
      const id = crypto.randomUUID();
      const next = design ? { ...design.copy } : copy;
      if (design)
        for (const key of [
          ...Object.keys(next),
          "photo",
          "whatsapp",
          "enquiries",
          "speed",
        ]) {
          if (
            !["bgColor", "accentColor", "accentSecondary"].includes(key) &&
            typeof copy[key] === "string"
          )
            next[key] = copy[key];
        }
      const slug = design?.slug || item.slug;
      sessionStorage.setItem(
        "sf-draft:" + id,
        JSON.stringify({
          slug,
          copy: next,
          choices,
          brief,
          locked,
          step,
          checked: choices.length,
        }),
      );
      location.assign(
        step
          ? "/login?resume=" + id
          : "/templates/" + slug + "?draft=" + id + "#edit",
      );
    } catch {
      notify(
        "Allow storage in this tab to keep your draft while switching pages.",
      );
    }
  }
  const html = source
    ? renderOriginal(item, source, copy)
    : templateSite(item, copy);
  const tsx =
    'export default function Website(){return <iframe title="Website" style={{display:"block",width:"100%",height:"100dvh",border:0}} srcDoc={' +
    JSON.stringify(html) +
    "}/>}";
  const prompt =
    (verbatimPrompt || item.prompt) +
    "\nPreserve the selected design and use this content:\n" +
    JSON.stringify(copy, null, 2) +
    "\n" +
    brief;
  function download(content: string, ext: string) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([content], {
        type: ext === "html" ? "text/html" : "text/plain",
      }),
    );
    a.download = item.slug + "." + ext;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  }
  async function perform(action: "ai" | "save" | "build") {
    if (action !== "ai" && !user) return openDraft(action);
    if (
      action === "build" &&
      !source &&
      (!/^[^\s@?]+@[^\s@?]+\.[^\s@?]+$/.test(copy.contactEmail) ||
        copy.contactEmail === "hello@yourbrand.com")
    ) {
      notify("Enter a contact email where customers can reach you.");
      document.getElementById("site-contactEmail")?.focus();
      return;
    }
    if (
      action === "build" &&
      copy.whatsapp &&
      !/^[1-9]\d{7,14}$/.test(copy.whatsapp)
    ) {
      notify("Check your WhatsApp phone number and country code.");
      return;
    }
    if (action === "ai" && request.trim()) {
      try {
        const direct = command(request, copy);
        if (direct) {
          update(direct);
          ask("");
          notify("Change applied. Use Undo to go back.");
          return;
        }
      } catch (e) {
        notify((e as Error).message);
        return;
      }
    }
    lock(true);
    notify(
      action === "ai" ? "Writing copy for " + item.title + "…" : "Saving…",
    );
    try {
      if (!source && action === "build") await inspectLayout(html);
      const endpoint =
        action === "ai"
          ? "studio"
          : action === "save"
            ? "custom-templates"
            : "template-build";
      const body =
        action === "ai"
          ? {
              prompt: request.trim() || brief,
              copyOnly: true,
              scope,
              ...(request.trim()
                ? {
                    existing: Object.fromEntries(
                      Object.entries(copy).filter(
                        ([k]) =>
                          Object.hasOwn(labels, k) && k !== "contactEmail",
                      ),
                    ),
                    instruction:
                      "Edit the existing copy as requested. Preserve the meaning, brand and all unrelated fields. Return translated text in the requested language.",
                  }
                : {}),
            }
          : action === "save"
            ? {
                templateSlug: item.slug,
                ...copy,
                templateCopy: copy,
                templateLocks: locked,
                customNotes: brief,
              }
            : { slug: item.slug, copy };
      const r = await fetch("/api/" + endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await r.json();
      if (r.status === 401 && action !== "ai") return openDraft(action);
      if (!r.ok) throw Error(data.error || "Please try again.");
      if (action === "ai") {
        const only: Record<string, string[]> = {
          intro: [
            "headline",
            "subtitle",
            "eyebrow",
            "primaryCta",
            "secondaryCta",
          ],
          services: [
            "services",
            "service1",
            "detail1",
            "service2",
            "detail2",
            "service3",
            "detail3",
          ],
          closing: ["closing"],
        };
        const next = mergeCopy(copy, data.plan, [
          ...locked,
          ...Object.keys(copy).filter(
            (k) => only[scope] && !only[scope].includes(k),
          ),
        ]);
        if (!source) await inspectLayout(templateSite(item, next));
        update(next);
        ask("");
        notify("Copy updated. Review the wording before publishing.");
      } else if (action === "save") {
        notify("Draft saved to your account.");
      } else {
        release(data.id);
        document
          .querySelector<HTMLDetailsElement>(
            ".template-fields>details:last-of-type",
          )
          ?.setAttribute("open", "");
        notify("Build saved. Choose Publish website below to make it public.");
      }
    } catch (e) {
      notify(e instanceof Error ? e.message : "Please try again.");
    } finally {
      lock(false);
    }
  }
  function field(key: string, caption?: string | number) {
    const attrs = {
      id: "site-" + key,
      value: copy[key],
      maxLength: 1800,
      className: "field-input",
      onChange: (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
      ) => {
        update({ ...copy, [key]: e.target.value }, key);
        notify("");
      },
    };
    return (
      <label key={key}>
        {typeof caption === "string" ? caption : labels[key]}
        {key === "subtitle" || key.startsWith("detail") ? (
          <textarea
            {...attrs}
            rows={3}
            style={{ height: "auto", padding: 12 }}
          />
        ) : (
          <input
            {...attrs}
            type={
              key === "bgColor" || key.startsWith("accent")
                ? "color"
                : key === "contactEmail"
                  ? "email"
                  : "text"
            }
          />
        )}
      </label>
    );
  }
  const frame = (full = false) => (
    <iframe
      title={full ? "Full website" : "Editable website"}
      sandbox="allow-scripts"
      style={{
        width: mobile ? "min(100%,390px)" : "100%",
        display: "block",
        margin: "auto",
        height: full ? "85vh" : "min(68vh,760px)",
        borderRadius: 12,
        border: 0,
        background: copy.bgColor,
      }}
      ref={full ? undefined : preview}
      srcDoc={picking && !full && !source ? editable(html) : html}
    />
  );
  return (
    <div style={{ marginTop: 20 }}>
      <div className="template-tools" style={{ marginTop: 18 }}>
        <strong style={{ marginRight: "auto" }}>
          {item.title} ·{" "}
          {source ? "Original interactive design" : "Rebuilt 3D scene"}
        </strong>
        <button
          className="btn-secondary btn-sm"
          onClick={() => toggleFavorite(item.id)}
        >
          {favorites.includes(item.id) ? "★ Saved" : "☆ Favorite"}
        </button>
        <button
          className="btn-secondary btn-sm"
          onClick={() =>
            navigator.clipboard.writeText(location.href).then(
              () => notify("Template link copied."),
              () => notify("Copy the address from your browser."),
            )
          }
        >
          Share template
        </button>
        <button
          disabled={busy}
          className="btn-secondary btn-sm"
          onClick={() => perform("save")}
        >
          {user || loading ? "Save draft" : "Sign in to save"}
        </button>
        <button
          className="btn-primary btn-sm"
          onClick={() => download(html, "html")}
        >
          Download website
        </button>
      </div>
      <div className="template-tools" style={{ marginBlock: 18 }}>
        <strong style={{ marginRight: "auto" }}>Review your website</strong>
        {!source && (
          <button
            className="btn-secondary btn-sm"
            aria-pressed={picking}
            onClick={() => {
              place([]);
              pick(!picking);
            }}
          >
            {picking ? "Finish selecting text" : "Click to edit text"}
          </button>
        )}
        <button
          className="btn-secondary btn-sm"
          disabled={!history.length || busy}
          onClick={() => {
            ahead([copy, ...future]);
            setCopy(history[history.length - 1]);
            past(history.slice(0, -1));
            last.current.key = "";
            release(undefined);
            notify("");
          }}
        >
          Undo
        </button>
        <button
          className="btn-secondary btn-sm"
          disabled={!future.length || busy}
          onClick={() => {
            past([...history, copy]);
            setCopy(future[0]);
            ahead(future.slice(1));
            last.current.key = "";
            release(undefined);
            notify("");
          }}
        >
          Redo
        </button>
        <a className="btn-primary btn-sm" href="#publish-step">
          Go to publishing ↓
        </a>
      </div>
      {choices.length > 1 && (
        <div className="template-tools" style={{ marginBottom: 20 }}>
          <strong>Try another design with your words</strong>
          {choices.map((c) => (
            <button
              key={c.slug}
              type="button"
              className={
                c.slug === item.slug
                  ? "btn-primary btn-sm"
                  : "btn-secondary btn-sm"
              }
              disabled={busy || c.slug === item.slug}
              onClick={() => openDraft(undefined, c)}
            >
              {c.title}
            </button>
          ))}
        </div>
      )}
      <div className="template-workspace">
        <fieldset
          disabled={busy}
          className="template-fields"
          style={{ border: 0, minWidth: 0, padding: 0 }}
        >
          <label>
            What would you like to change?
            <textarea
              className="field-textarea"
              value={request}
              maxLength={1800}
              onChange={(e) => ask(e.target.value)}
              placeholder="Change the headline to Fresh every morning, or translate the page into Hindi"
            />
          </label>
          <div className="template-tools">
            {!source && (
              <select
                className="field-input"
                style={{ colorScheme: "dark" }}
                value={scope}
                aria-label="Edit section"
                onChange={(e) => target(e.target.value)}
              >
                <option value="all">Whole page</option>
                <option value="intro">Introduction only</option>
                <option value="services">Highlights only</option>
                <option value="closing">Closing only</option>
              </select>
            )}
            <button
              disabled={!request.trim() && !brief.trim()}
              className="btn-primary btn-sm"
              onClick={() => perform("ai")}
            >
              {request.trim() ? "Apply changes" : "Rewrite from my brief"}
            </button>
          </div>
          <details>
            <summary>Business description</summary>
            <textarea
              aria-label="Business description"
              className="field-textarea"
              value={brief}
              maxLength={2000}
              onChange={(e) => write(e.target.value)}
            />
          </details>
          {!source && (
            <details>
              <summary>Customer enquiries & WhatsApp</summary>
              <div className="template-fields">
                <label>
                  Hosted contact form
                  <select
                    className="field-input"
                    style={{ colorScheme: "dark" }}
                    value={copy.enquiries || "off"}
                    onChange={(e) =>
                      update({ ...copy, enquiries: e.target.value })
                    }
                  >
                    <option value="contact">Enquiries</option>
                    <option value="booking">Appointment requests</option>
                    <option value="off">Email link only</option>
                  </select>
                </label>
                <small>
                  After publishing, requests appear in your website inbox.
                  Confirm appointments by email.
                </small>
                <label>
                  WhatsApp number with country code
                  <input
                    className="field-input"
                    type="tel"
                    value={copy.whatsapp || ""}
                    placeholder="919876543210"
                    onChange={(e) =>
                      update(
                        {
                          ...copy,
                          whatsapp: e.target.value
                            .replace(/\D/g, "")
                            .slice(0, 15),
                        },
                        "whatsapp",
                      )
                    }
                  />
                </label>
              </div>
            </details>
          )}
          {!source && item.slug !== "sprig" && (
            <details>
              <summary>Photos, animation & section order</summary>
              <div className="template-fields">
                <label>
                  Highlight photo
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => photo(e.target.files?.[0])}
                  />
                </label>
                <label>
                  Product mockup
                  <input
                    value={artPrompt}
                    onChange={(e) => describeArt(e.target.value)}
                    placeholder="e.g. rose skincare in a jar"
                  />
                </label>
                <button
                  type="button"
                  disabled={busy}
                  className="btn-secondary btn-sm"
                  onClick={makeArt}
                >
                  Generate branded mockup
                </button>
                {user && photography && (
                  <>
                    <small>
                      Photo generation sends only the product description to the
                      configured image service.
                    </small>
                    <button
                      type="button"
                      className="btn-secondary btn-sm"
                      disabled={
                        busy || !artPrompt.trim() || artPrompt.length > 600
                      }
                      onClick={generatePhoto}
                    >
                      Generate product photo
                    </button>
                  </>
                )}
                {copy.photo && (
                  <button
                    className="btn-secondary btn-sm"
                    onClick={() => update({ ...copy, photo: "" })}
                  >
                    Remove photo
                  </button>
                )}
                <label>
                  Scroll length
                  <select
                    className="field-input"
                    style={{ colorScheme: "dark" }}
                    value={copy.speed || "normal"}
                    onChange={(e) => update({ ...copy, speed: e.target.value })}
                  >
                    <option value="short">Quick</option>
                    <option value="normal">Original</option>
                    <option value="long">Cinematic</option>
                  </select>
                </label>
                <small>
                  Drag highlights or use the arrows to change their order.
                </small>
                {[1, 2, 3].map((i) => (
                  <div
                    className="template-tools"
                    key={i}
                    draggable
                    onDragStart={() => (dragged.current = i)}
                    onDragEnd={() => (dragged.current = 0)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      move(dragged.current, i);
                    }}
                  >
                    <span style={{ flex: 1, overflowWrap: "anywhere" }}>
                      {copy["service" + i]}
                    </span>
                    <button
                      className="btn-secondary btn-sm"
                      aria-label={"Move highlight " + i + " up"}
                      disabled={i === 1}
                      onClick={() => move(i, i - 1)}
                    >
                      ↑
                    </button>
                    <button
                      className="btn-secondary btn-sm"
                      aria-label={"Move highlight " + i + " down"}
                      disabled={i === 3}
                      onClick={() => move(i, i + 1)}
                    >
                      ↓
                    </button>
                  </div>
                ))}
              </div>
            </details>
          )}
          {source ? (
            <>
              <small>
                Some labels are drawn by scripts or baked into artwork. Check
                the live preview. External assets require internet access.
              </small>
              {bindings(item, source).map((key, i) =>
                field(
                  key,
                  labels[key] || source.fields[i][0] + " · " + (i + 1),
                ),
              )}
            </>
          ) : (
            <>
              {Object.keys(labels).slice(0, 7).map(field)}
              <details>
                <summary style={{ cursor: "pointer" }}>
                  Highlights & closing text
                </summary>
                <div className="template-fields">
                  {Object.keys(labels).slice(7, 15).map(field)}
                </div>
              </details>
              <details>
                <summary style={{ cursor: "pointer" }}>Optional colors</summary>
                <div className="template-fields">
                  {Object.keys(labels).slice(15).map(field)}
                </div>
              </details>
            </>
          )}
          <p id="publish-step" style={{ scrollMarginTop: 110 }}>
            Check your wording and contact details. The next step saves a
            private version. You’ll confirm before it goes live.
          </p>
          <button className="btn-primary" onClick={() => perform("build")}>
            {user || loading
              ? "Next → Review & publish"
              : "Sign in to continue publishing"}
          </button>
          {note && <small role="status">{note}</small>}
          {user && <Releases latest={latest} busy={busy} />}
        </fieldset>
        <div className="template-stage">
          <div className="template-tools">
            {["Desktop", "Mobile"].map((l, i) => (
              <button
                key={l}
                aria-pressed={mobile === !!i}
                className={
                  mobile === !!i ? "btn-primary btn-sm" : "btn-secondary btn-sm"
                }
                onClick={() => size(!!i)}
              >
                {l}
              </button>
            ))}
            <button
              className="btn-secondary btn-sm"
              onClick={() => {
                expand(true);
                dialog.current?.showModal();
              }}
            >
              Fullscreen ↗
            </button>
          </div>
          <p
            role="status"
            style={{
              fontSize: 14,
              marginBottom: 10,
              color: "var(--color-foam)",
            }}
          >
            {note ||
              "Edit the text directly or write it with AI. Layout and motion stay fixed."}
          </p>
          <div
            style={{
              position: "relative",
              overflow: "hidden",
              width: mobile ? "min(100%,390px)" : "100%",
              margin: "auto",
              borderRadius: 12,
            }}
          >
            {frame()}
            {picking &&
              rects.map((r, i) => (
                <button
                  key={r.key + i}
                  type="button"
                  title={"Edit " + labels[r.key]}
                  aria-label={"Edit " + labels[r.key]}
                  onClick={() => editField(r.key)}
                  style={{
                    position: "absolute",
                    left: r.x * 100 + "%",
                    top: r.y * 100 + "%",
                    width: r.w * 100 + "%",
                    height: r.h * 100 + "%",
                    border: "1px dashed #20c5ba",
                    background: "#20c5ba12",
                    cursor: "text",
                    padding: 0,
                    borderRadius: 3,
                  }}
                />
              ))}
          </div>
        </div>
      </div>
      <dialog
        ref={dialog}
        onClose={() => expand(false)}
        style={{
          background: "#10151c",
          border: 0,
          width: "96vw",
          margin: "auto",
          padding: 12,
          borderRadius: 14,
        }}
      >
        <button
          className="btn-secondary btn-sm"
          onClick={() => dialog.current?.close()}
        >
          Close preview
        </button>
        {expanded && frame(true)}
      </dialog>
      <div className="template-tools" style={{ marginTop: 24 }}>
        <button
          className="btn-secondary btn-sm"
          onClick={() => download(tsx, "tsx")}
        >
          Download TSX
        </button>
        <button
          className="btn-secondary btn-sm"
          onClick={() => download(prompt, "txt")}
        >
          Download prompt
        </button>
      </div>
      {[
        ["Rebuild prompt", prompt],
        ["Edited source", tsx],
      ].map(([title, text]) => (
        <details key={title}>
          <summary style={{ cursor: "pointer", paddingBlock: 10 }}>
            {title}
          </summary>
          <button
            className="btn-secondary btn-sm"
            onClick={() =>
              navigator.clipboard.writeText(text).then(
                () => notify("Copied."),
                () => notify("Select the text to copy."),
              )
            }
          >
            Copy {title.toLowerCase()}
          </button>
          <pre
            className="prompt-code-pre"
            style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}
          >
            {text}
          </pre>
        </details>
      ))}
    </div>
  );
}

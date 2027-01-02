"use client";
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
  const [before, remember] = useState<Copy>();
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
        for (const key of Object.keys(content))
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
        for (const key of Object.keys(next)) {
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
          ? { prompt: brief, copyOnly: true }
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
        const next = mergeCopy(copy, data.plan, locked);
        if (!source) await inspectLayout(templateSite(item, next));
        remember(copy);
        setCopy(next);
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
        setCopy({ ...copy, [key]: e.target.value });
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
      srcDoc={html}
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
        <strong style={{ marginRight: "auto" }}>
          Review your preview and edit the text below.
        </strong>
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
            Write with AI
            <textarea
              className="field-textarea"
              value={brief}
              maxLength={2000}
              onChange={(e) => write(e.target.value)}
              placeholder="Describe your brand, customers and services. AI will fill in the text and keep this design."
            />
          </label>
          <div className="template-tools">
            <button
              disabled={!brief.trim()}
              className="btn-primary btn-sm"
              onClick={() => perform("ai")}
            >
              Write website copy
            </button>
            {before && (
              <button
                className="btn-secondary btn-sm"
                onClick={() => {
                  setCopy(before);
                  remember(undefined);
                  notify("");
                }}
              >
                Undo AI
              </button>
            )}
          </div>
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
          {frame()}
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

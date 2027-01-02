import { recentPlan, rememberPlan } from "@/lib/recentPlan";
import { Releases } from "./Releases";
import { useState, useRef, useEffect } from "react";
import type { BuilderProject } from "@/lib/builderExport";
import { applyPlan, briefContext } from "@/lib/studio";

export function Studio({
  project,
  apply,
}: {
  project: BuilderProject;
  apply: (p: BuilderProject) => void;
}) {
  const [brief, setBrief] = useState("");
  const [fresh, setFresh] = useState(true);
  const [job, setJob] = useState<AbortController | null>(null);
  const [message, setMessage] = useState("");
  const active = useRef(project);
  useEffect(() => {
    active.current = project;
  }, [project]);
  const [published, setPublished] = useState<{
    id: string;
    url: string;
    names: string[];
    checks: string[];
    repaired: boolean;
    version: string;
    design?: { selected: string; requested: string; compact: boolean };
  } | null>(null);
  async function publish(
    site: BuilderProject,
    controller: AbortController,
    redesign = false,
  ) {
    setMessage(
      "Rendering media, packaging pages and testing three screen sizes…",
    );
    const version = JSON.stringify(site);
    const res = await fetch("/api/publish", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({ ...site, redesign }),
    });
    const report = await res.json();
    if (!res.ok) throw Error(report.error || "Publishing failed");
    const selected = { ...site, layout: report.design.selected };
    const unchanged = JSON.stringify(active.current) === version;
    if (unchanged && selected.layout !== site.layout) apply(selected);
    setPublished({
      ...report,
      version: unchanged ? JSON.stringify(selected) : version,
    });
    setMessage(
      report.names.length +
        " pages · " +
        report.checks.length +
        " browser checks passed" +
        (report.repaired ? " · overflow repaired" : "") +
        " · " +
        report.interactions.length +
        " interactions tested. Review claims before sharing.",
    );
  }
  async function run(rebuild = false, redesign = false) {
    const controller = new AbortController();
    setJob(controller);
    setMessage(
      fresh
        ? "Writing your site with Qwen. This can take a couple of minutes…"
        : "Revising your draft…",
    );
    try {
      if (rebuild) {
        await publish(project, controller, redesign);
        return;
      }
      const body = JSON.stringify({
        prompt: brief,
        current: fresh ? undefined : briefContext(project),
      });
      const cached = fresh ? recentPlan(body) : null;
      const { plan, error } = cached
        ? { plan: cached }
        : await (
            await fetch("/api/studio", {
              method: "POST",
              signal: controller.signal,
              headers: { "Content-Type": "application/json" },
              body,
            })
          ).json();
      if (error) throw Error(error);
      if (fresh && !cached) rememberPlan(body, plan);
      const next = applyPlan(project, plan, fresh, brief);
      if (JSON.stringify(next) === JSON.stringify(project))
        throw Error(
          "No supported changes detected. Try specifying a headline, palette or service.",
        );
      if (controller.signal.aborted) return;
      if (active.current !== project)
        throw Error(
          "The draft changed during generation. Run again to keep your edits.",
        );
      apply(next);
      setFresh(false);
      setBrief("");
      await publish(next, controller);
    } catch (error) {
      setMessage(
        controller.signal.aborted
          ? "Stopped. Any completed edits remain in the canvas."
          : error instanceof Error
            ? error.message
            : "Generation failed.",
      );
    } finally {
      setJob(null);
    }
  }
  return (
    <section
      className="glass"
      style={{
        padding: "clamp(16px,3vw,30px)",
        borderRadius: 22,
        background: "linear-gradient(115deg,#102728,#11151e)",
        color: "#effffc",
        display: "grid",
        gap: 16,
      }}
    >
      <div
        style={{
          display: "flex",
          gap: 10,
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <strong style={{ marginRight: "auto" }}>ScrollFlow AI</strong>
        {["New site", "Edit current"].map((label, i) => (
          <button
            key={label}
            disabled={!!job}
            aria-pressed={fresh === (i === 0)}
            className={
              fresh === (i === 0)
                ? "btn-primary btn-sm"
                : "btn-secondary btn-sm"
            }
            onClick={() => {
              setFresh(i === 0);
              setMessage("");
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <div
        style={{
          display: "flex",
          gap: 10,
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <span>Current layout</span>
        {(["center", "editorial", "orbit", "grid"] as const).map((layout) => (
          <button
            key={layout}
            disabled={!!job}
            className={
              (project.layout || "center") === layout
                ? "btn-primary btn-sm"
                : "btn-secondary btn-sm"
            }
            onClick={() => apply({ ...project, layout })}
          >
            {layout === "orbit"
              ? "Animated orbit"
              : layout === "center"
                ? "Centered"
                : layout === "grid"
                  ? "Grid"
                  : "Editorial"}
          </button>
        ))}
      </div>
      <textarea
        aria-label="Website brief"
        rows={3}
        disabled={!!job}
        maxLength={2000}
        value={brief}
        onChange={(e) => setBrief(e.target.value)}
        placeholder={
          fresh
            ? "Describe your brand, customers, services, visual style and contact email…"
            : "Try “Make the headline shorter and switch to a white background.”"
        }
        style={{
          width: "100%",
          font: "inherit",
          fontSize: 17,
          lineHeight: 1.55,
          resize: "vertical",
          padding: 16,
          background: "#071315",
          color: "inherit",
          borderRadius: 12,
          border: "1px solid #355151",
        }}
      />
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          flexWrap: "wrap",
        }}
      >
        {!job &&
          fresh &&
          !brief &&
          [
            "Build Nila Bakery in Mysuru. Use an editorial layout. Include a FAQ.\nProducts: Sourdough ₹120, Cake ₹500",
            "A minimalist white portfolio for a Bengaluru architect",
            "A violet AI studio for independent retailers",
            "Design an editorial project dashboard with a sunrise landscape.\nApp: Projects | Client, Deadline, Budget",
          ].map((example, i) => (
            <button
              key={example}
              className="btn-secondary btn-sm"
              onClick={() => setBrief(example)}
            >
              {["Bakery", "Portfolio", "AI studio", "Tracker"][i]}
            </button>
          ))}
        <span
          role="status"
          style={{ fontSize: 14, flex: "1 1 200px", color: "#b6dcd5" }}
        >
          {message || "Qwen · No cloud API required"}
        </span>
        {job ? (
          <button className="btn-secondary" onClick={() => job.abort()}>
            Cancel
          </button>
        ) : (
          <button
            className="btn-primary"
            disabled={!brief.trim()}
            onClick={() => run()}
          >
            {fresh ? "Generate website →" : "Apply changes →"}
          </button>
        )}
      </div>
      <div
        style={{
          borderTop: "1px solid #39534e",
          paddingTop: 14,
          display: "flex",
          alignItems: "center",
          gap: 14,
          flexWrap: "wrap",
        }}
      >
        <button
          className="btn-secondary btn-sm"
          disabled={!!job}
          onClick={() => run(true)}
        >
          Build & test current site
        </button>
        <button
          className="btn-secondary btn-sm"
          disabled={!!job}
          onClick={() => run(true, true)}
        >
          Auto redesign
        </button>
        <small>
          For a tracker add “App: Projects | Client, Deadline, Budget”. Records
          stay in the browser.
        </small>
        <small>
          For a shop, add a separate line like “Products: Bread ₹120, Cake
          ₹500”. Orders are unpaid. Add a custom page with “Form: Request a
          quote | Name, Service, Budget”.
        </small>
      </div>
      <Releases latest={published?.id} busy={!!job} />
      {published && (
        <div style={{ display: "grid", gap: 14 }}>
          {published.design && (
            <small>
              Compared 4 layouts across 3 screen sizes · Selected{" "}
              {published.design.selected}
              {published.design.compact ? " · Adjusted heading size" : ""}
            </small>
          )}
          {published.version !== JSON.stringify(project) && (
            <strong>
              Previous build · rebuild to include your current edits
            </strong>
          )}
          <div
            style={{
              display: "flex",
              gap: 16,
              alignItems: "center",
              flexWrap: "wrap",
            }}
          >
            <a
              className="btn-primary"
              href={published.url + "/index.html"}
              target="_blank"
              rel="noreferrer"
            >
              Open website ↗
            </a>
            <a
              href={published.url + "/cover.png"}
              target="_blank"
              rel="noreferrer"
            >
              Cover image
            </a>
            <a href={"/api/publish?id=" + published.id} download="website.zip">
              Full project ZIP ↓
            </a>
            <a
              href={published.url + "/model.obj"}
              target="_blank"
              rel="noreferrer"
            >
              3D model
            </a>
            <a
              href={published.url + "/motion.webm"}
              target="_blank"
              rel="noreferrer"
            >
              Video
            </a>
            <small>
              Anyone with the preview link can open it for two hours. ZIP
              includes the backend. HTML and TSX below export the single-page
              canvas.
            </small>
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {published.names.map((name) => (
              <a
                key={name}
                className="btn-secondary btn-sm"
                target="_blank"
                rel="noreferrer"
                href={published.url + "/" + name + ".html"}
              >
                {name === "index" ? "Home" : name}
              </a>
            ))}
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 2fr 3fr",
              gap: 10,
            }}
          >
            {[390, 768, 1440].map((width) => (
              <a
                key={width}
                href={
                  "/api/publish?id=" +
                  published.id +
                  "&file=preview-" +
                  width +
                  ".png"
                }
                target="_blank"
                rel="noreferrer"
                style={{
                  display: "block",
                  height: 210,
                  background:
                    "url(/api/publish?id=" +
                    published.id +
                    "&file=preview-" +
                    width +
                    ".png) top center/100% auto no-repeat",
                  borderRadius: 10,
                }}
                aria-label={"Preview at " + width + " pixels"}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

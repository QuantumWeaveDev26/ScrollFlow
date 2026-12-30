"use client";

import {Studio} from "./Studio";
import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { TEMPLATES } from "@/data/catalog";
import { useAuth } from "./AuthProvider";
import {
  STARTER_PROJECTS,
  THEME_PRESETS,
  createSection,
  generateBuilderHtml,
  generateBuilderTsx,
  makeId,
  type BuilderProject,
  type BuilderSection,
  type BuilderSectionType,
  type BuilderTheme,
} from "@/lib/builderExport";

const SECTION_TYPES: Array<{ type: BuilderSectionType; label: string }> = [
  { type: "hero", label: "Hero" },
  { type: "features", label: "Features" },
  { type: "stats", label: "Stats" },
  { type: "about", label: "About" },
  { type: "faq", label: "FAQ" },
  { type: "cta", label: "CTA" },
  { type: "footer", label: "Footer" },
];

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "9px 12px",
  borderRadius: 10,
  background: "rgba(255,255,255,0.04)",
  border: "1px solid var(--color-line-strong)",
  color: "var(--color-star)",
  fontSize: 13,
  fontFamily: "inherit",
  outline: "none",
};

const labelStyle: React.CSSProperties = {
  display: "block",
  fontFamily: "var(--font-mono)",
  fontSize: 10.5,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
  color: "var(--color-mist)",
  marginBottom: 5,
};

function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

const AUTOSAVE_KEY = "scrollflow-builder-autosave-v1";

export function WebsiteBuilderClient() {
  const { user } = useAuth();
  const [project, setProjectRaw] = useState<BuilderProject>(STARTER_PROJECTS[0].project);
  const [past, setPast] = useState<BuilderProject[]>([]);
  const [future, setFuture] = useState<BuilderProject[]>([]);
  const [selectedId, setSelectedId] = useState<string>(STARTER_PROJECTS[0].project.sections[0].id);
  const [leftTab, setLeftTab] = useState<"sections" | "theme" | "settings">("sections");
  const [viewport, setViewport] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [fullscreen, setFullscreen] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved" | "local" | "error">("idle");
  const [saveMessage, setSaveMessage] = useState<string>("");
  const [copiedHtml, setCopiedHtml] = useState(false);

  const commitProject = (updater: BuilderProject | ((prev: BuilderProject) => BuilderProject)) => {
    setProjectRaw((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      if (next === prev) return prev;
      setPast((p) => [...p.slice(-24), prev]);
      setFuture([]);
      return next;
    });
  };

  const handleUndo = () => {
    if (past.length === 0) return;
    const previous = past[past.length - 1];
    setPast((p) => p.slice(0, -1));
    setFuture((f) => [project, ...f.slice(0, 24)]);
    setProjectRaw(previous);
    if (previous.sections[0] && !previous.sections.some((s) => s.id === selectedId)) {
      setSelectedId(previous.sections[0].id);
    }
  };

  const handleRedo = () => {
    if (future.length === 0) return;
    const next = future[0];
    setFuture((f) => f.slice(1));
    setPast((p) => [...p.slice(-24), project]);
    setProjectRaw(next);
    if (next.sections[0] && !next.sections.some((s) => s.id === selectedId)) {
      setSelectedId(next.sections[0].id);
    }
  };

  // Rehydrate saved Builder project if ?edit=<id> is present, else restore localStorage autosave
  useEffect(() => {
    if (typeof window === "undefined") return;
    const editId = new URLSearchParams(window.location.search).get("edit");
    let active = true;

    const restoreLocal = () => {
      try {
        const raw = window.localStorage.getItem(AUTOSAVE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw) as BuilderProject | undefined;
        if (active && parsed && Array.isArray(parsed.sections) && parsed.sections.length > 0) {
          setProjectRaw(parsed);
          setSelectedId(parsed.sections[0].id);
        }
      } catch {
        // ignore invalid localStorage data
      }
    };

    if (!editId) {
      const raf = requestAnimationFrame(restoreLocal);
      return () => {
        active = false;
        cancelAnimationFrame(raf);
      };
    }

    (async () => {
      try {
        const res = await fetch(`/api/custom-templates?id=${encodeURIComponent(editId)}`, {
          cache: "no-store",
        });
        if (!res.ok) {
          restoreLocal();
          return;
        }
        const data = await res.json();
        const saved = data?.edit?.builderState as BuilderProject | undefined;
        if (!active || !saved || !Array.isArray(saved.sections) || saved.sections.length === 0) {
          return;
        }
        setProjectRaw(saved);
        setSelectedId(saved.sections[0].id);
      } catch {
        restoreLocal();
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  // Auto-save active project to localStorage
  useEffect(() => {
    if (typeof window === "undefined") return;
    const timer = setTimeout(() => {
      try {
        window.localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(project));
      } catch {
        // ignore storage quota errors
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [project]);

  // Keyboard Undo / Redo shortcuts (skip when typing inside form inputs)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const selectedSection =
    project.sections.find((s) => s.id === selectedId) ?? project.sections[0];

  const previewHtml = useMemo(() => generateBuilderHtml(project), [project]);

  const updateSection = (id: string, patch: Partial<BuilderSection>) => {
    commitProject((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  };

  const addSection = (type: BuilderSectionType) => {
    const next = createSection(type);
    commitProject((prev) => {
      const footerIdx = prev.sections.findIndex((s) => s.type === "footer");
      const sections = [...prev.sections];
      if (type !== "footer" && footerIdx >= 0) {
        sections.splice(footerIdx, 0, next);
      } else {
        sections.push(next);
      }
      return { ...prev, sections };
    });
    setSelectedId(next.id);
  };

  const removeSection = (id: string) => {
    commitProject((prev) => {
      if (prev.sections.length <= 1) return prev;
      const sections = prev.sections.filter((s) => s.id !== id);
      if (selectedId === id) setSelectedId(sections[0].id);
      return { ...prev, sections };
    });
  };

  const moveSection = (id: string, dir: -1 | 1) => {
    commitProject((prev) => {
      const idx = prev.sections.findIndex((s) => s.id === id);
      const target = idx + dir;
      if (idx < 0 || target < 0 || target >= prev.sections.length) return prev;
      const sections = [...prev.sections];
      [sections[idx], sections[target]] = [sections[target], sections[idx]];
      return { ...prev, sections };
    });
  };

  const applyStarter = (starterId: string) => {
    const found = STARTER_PROJECTS.find((p) => p.id === starterId);
    if (!found) return;
    const cloned: BuilderProject = JSON.parse(JSON.stringify(found.project));
    commitProject(cloned);
    setSelectedId(cloned.sections[0]?.id ?? "");
  };

  const loadFromTemplate = (slug: string) => {
    const tpl = TEMPLATES.find((t) => t.slug === slug);
    if (!tpl) return;
    const hero = createSection("hero");
    hero.eyebrow = tpl.category.toUpperCase();
    hero.heading = tpl.title;
    hero.subheading = tpl.description;
    hero.imageUrl = tpl.posterUrl || "";
    const features = createSection("features");
    features.heading = `Highlights of ${tpl.title}`;
    features.items = tpl.tags.slice(0, 3).map((tag) => ({
      id: makeId("card"),
      title: tag.replaceAll("-", " ").replace(/\b\w/g, (c) => c.toUpperCase()),
      body: `Tailored ${tag} experience designed cleanly for ${tpl.title}.`,
    }));
    const cta = createSection("cta");
    cta.heading = `Ready to launch ${tpl.title}?`;
    const footer = createSection("footer");
    footer.heading = tpl.title;
    footer.body = `© 2026 ${tpl.title}. All rights reserved.`;

    const next: BuilderProject = {
      siteName: tpl.title,
      tagline: tpl.category,
      navCtaLabel: "Get Started →",
      navCtaHref: "#cta",
      showNavbar: true,
      theme: {
        bgColor: "#07080a",
        surfaceColor: "#101318",
        textColor: "#f3f5f8",
        mutedColor: "#9aa2ad",
        accentColor: tpl.accent[2] || "#8bf3e6",
        accentSecondary: tpl.accent[1] || "#46b7ff",
        fontPair: "bricolage",
        isLight: false,
      },
      sections: [hero, features, cta, footer],
    };
    commitProject(next);
    setSelectedId(hero.id);
  };

  const handleSave = async () => {
    setSaveStatus("saving");
    setSaveMessage("");
    try {
      window.localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(project));
    } catch {
      // ignore localStorage errors
    }

    if (!user) {
      setSaveStatus("local");
      setSaveMessage("Saved locally in this browser. Sign in to sync to your Account (/account).");
      return;
    }

    try {
      const hero = project.sections.find((s) => s.type === "hero");
      const res = await fetch("/api/custom-templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateSlug: `builder-${project.siteName.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "site"}`,
          brandTitle: project.siteName,
          eyebrow: hero?.eyebrow || "CUSTOM WEBSITE",
          headline: hero?.heading || project.siteName,
          subtitle: hero?.subheading || project.tagline,
          primaryCta: hero?.primaryCtaLabel || project.navCtaLabel,
          secondaryCta: hero?.secondaryCtaLabel || "",
          bgColor: project.theme.bgColor,
          accentColor: project.theme.accentColor,
          accentSecondary: project.theme.accentSecondary,
          customNotes: `Created in ScrollFlow Website Builder (${project.sections.length} sections)`,
          builderState: project,
        }),
      });
      if (res.status === 401) {
        setSaveStatus("local");
        setSaveMessage("Saved locally in this browser. Sign in to sync to your Account (/account).");
        return;
      }
      if (!res.ok) {
        setSaveStatus("error");
        setSaveMessage("Could not reach the server. Your draft is safely auto-saved in this browser.");
        return;
      }
      setSaveStatus("saved");
      setSaveMessage("Saved to your Account (/account) ✓");
    } catch {
      setSaveStatus("local");
      setSaveMessage("Saved locally in this browser. Reconnect or sign in to sync.");
    }
  };

  const handleOpenPreviewTab = () => {
    const blob = new Blob([previewHtml], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleCopyHtml = async () => {
    try {
      await navigator.clipboard.writeText(previewHtml);
      setCopiedHtml(true);
      setTimeout(() => setCopiedHtml(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const setProject = (updater: BuilderProject | ((prev: BuilderProject) => BuilderProject)) => {
    commitProject(updater);
  };

  const setThemePatch = (patch: Partial<BuilderTheme>) => {
    commitProject((prev) => ({ ...prev, theme: { ...prev.theme, ...patch } }));
  };

  const previewWidth =
    viewport === "mobile" ? 390 : viewport === "tablet" ? 768 : "100%";

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <Studio project={project} apply={next=>{commitProject(next);setSelectedId(next.sections[0]?.id||"");setLeftTab("sections")}}/>
      {/* Top Action Bar */}
      <div
        className="glass"
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          padding: "12px 16px",
          borderRadius: 16,
          border: "1px solid var(--color-line-strong)",
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
          <span
            className="font-mono"
            style={{ fontSize: 10.5, letterSpacing: "0.14em", color: "var(--color-foam)", textTransform: "uppercase" }}
          >
            Start from:
          </span>
          {STARTER_PROJECTS.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => applyStarter(st.id)}
              className="btn-secondary btn-sm"
              style={{ fontSize: 12, padding: "6px 12px" }}
            >
              {st.label}
            </button>
          ))}
          <select
            aria-label="Load from ScrollFlow template"
            defaultValue=""
            onChange={(e) => {
              if (e.target.value) loadFromTemplate(e.target.value);
              e.target.value = "";
            }}
            style={{
              padding: "6px 10px",
              borderRadius: 9999,
              background: "var(--color-ink-2)",
              border: "1px solid var(--color-line-strong)",
              color: "var(--color-star)",
              fontSize: 12,
            }}
          >
            <option value="">Load any template ({TEMPLATES.length})...</option>
            {TEMPLATES.map((t) => (
              <option key={t.slug} value={t.slug}>
                {t.title} — {t.category}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
          <button
            type="button"
            onClick={handleUndo}
            disabled={past.length === 0}
            title="Undo (Ctrl+Z)"
            className="btn-secondary btn-sm"
            style={{ opacity: past.length === 0 ? 0.45 : 1, padding: "6px 10px" }}
          >
            ↶ Undo
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={future.length === 0}
            title="Redo (Ctrl+Y)"
            className="btn-secondary btn-sm"
            style={{ opacity: future.length === 0 ? 0.45 : 1, padding: "6px 10px" }}
          >
            ↷ Redo
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saveStatus === "saving"}
            className="btn-secondary btn-sm"
          >
            {saveStatus === "saving"
              ? "Saving..."
              : saveStatus === "saved"
                ? "Saved ✓"
                : saveStatus === "local"
                  ? "Saved Locally"
                  : saveStatus === "error"
                    ? "Retry Save"
                    : "Save Project"}
          </button>
          <button
            type="button"
            onClick={handleCopyHtml}
            className="btn-secondary btn-sm"
          >
            {copiedHtml ? "Copied HTML ✓" : "Copy HTML"}
          </button>
          <button
            type="button"
            onClick={() =>
              downloadFile(
                `${project.siteName.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "website"}.tsx`,
                generateBuilderTsx(project),
                "text/plain"
              )
            }
            className="btn-secondary btn-sm"
          >
            Export TSX
          </button>
          <button
            type="button"
            onClick={() => downloadFile("index.html", previewHtml, "text/html")}
            className="btn-primary btn-sm"
          >
            Download HTML ↓
          </button>
        </div>
      </div>

      {saveMessage && (
        <div
          role="status"
          style={{
            padding: "10px 14px",
            borderRadius: 12,
            border: `1px solid ${saveStatus === "error" ? "rgba(255,123,138,0.4)" : "rgba(139,243,230,0.35)"}`,
            background:
              saveStatus === "error"
                ? "rgba(255,123,138,0.08)"
                : "rgba(139,243,230,0.07)",
            color: saveStatus === "error" ? "#ff9aa6" : "var(--color-foam)",
            fontSize: 13,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <span>{saveMessage}</span>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            {saveStatus === "local" && (
              <Link href="/login" style={{ color: "var(--color-star)", textDecoration: "underline", fontWeight: 600 }}>
                Sign in →
              </Link>
            )}
            {saveStatus === "saved" && (
              <Link href="/account" style={{ color: "var(--color-star)", textDecoration: "underline", fontWeight: 600 }}>
                View in Account →
              </Link>
            )}
            <button
              type="button"
              onClick={() => setSaveMessage("")}
              style={{ color: "var(--color-mist)", fontSize: 12 }}
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Main Split Workspace */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(310px, 410px) minmax(0, 1fr)",
          gap: 18,
          alignItems: "start",
        }}
        className="builder-split-grid"
      >
        {/* Left Control Panel */}
        <aside
          style={{
            borderRadius: 18,
            border: "1px solid var(--color-line-strong)",
            background: "var(--color-ink-2)",
            overflow: "hidden",
          }}
        >
          {/* Panel Tabs */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr",
              borderBottom: "1px solid var(--color-line)",
            }}
          >
            {(["sections", "theme", "settings"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setLeftTab(tab)}
                style={{
                  padding: "11px 8px",
                  fontSize: 12,
                  fontWeight: 700,
                  textTransform: "capitalize",
                  background: leftTab === tab ? "rgba(139,243,230,0.12)" : "transparent",
                  color: leftTab === tab ? "var(--color-foam)" : "var(--color-mist)",
                  borderBottom:
                    leftTab === tab ? "2px solid var(--color-foam)" : "2px solid transparent",
                }}
              >
                {tab}
              </button>
            ))}
          </div>

          <div
            style={{
              padding: "16px 20px 16px 16px",
              display: "grid",
              gap: 16,
              maxHeight: 720,
              overflowY: "auto",
              scrollbarGutter: "stable",
            }}
          >
            {leftTab === "sections" && (
              <>
                {/* Section Order List */}
                <div>
                  <span style={labelStyle}>Page Sections ({project.sections.length})</span>
                  <div style={{ display: "grid", gap: 6 }}>
                    {project.sections.map((sec, idx) => {
                      const active = sec.id === selectedSection?.id;
                      return (
                        <div
                          key={sec.id}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 6,
                            padding: "8px 10px",
                            borderRadius: 10,
                            border: `1px solid ${active ? "var(--color-foam)" : "var(--color-line)"}`,
                            background: active ? "rgba(139,243,230,0.08)" : "rgba(255,255,255,0.02)",
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedId(sec.id)}
                            style={{
                              flex: 1,
                              textAlign: "left",
                              fontSize: 13,
                              fontWeight: 600,
                              color: active ? "var(--color-star)" : "var(--color-mist)",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            <span className="font-mono" style={{ fontSize: 10, color: "var(--color-foam)", marginRight: 6, textTransform: "uppercase" }}>
                              {sec.type}
                            </span>
                            {sec.heading}
                          </button>
                          <div style={{ display: "flex", gap: 2 }}>
                            <button
                              type="button"
                              aria-label="Move section up"
                              disabled={idx === 0}
                              onClick={() => moveSection(sec.id, -1)}
                              style={{ padding: "2px 6px", fontSize: 11, color: "var(--color-mist)" }}
                            >
                              ↑
                            </button>
                            <button
                              type="button"
                              aria-label="Move section down"
                              disabled={idx === project.sections.length - 1}
                              onClick={() => moveSection(sec.id, 1)}
                              style={{ padding: "2px 6px", fontSize: 11, color: "var(--color-mist)" }}
                            >
                              ↓
                            </button>
                            <button
                              type="button"
                              aria-label="Delete section"
                              disabled={project.sections.length <= 1}
                              onClick={() => removeSection(sec.id)}
                              style={{ padding: "2px 6px", fontSize: 11, color: "#ff7b8a" }}
                            >
                              ×
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Add Section Buttons */}
                <div>
                  <span style={labelStyle}>+ Add Section</span>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {SECTION_TYPES.map((st) => (
                      <button
                        key={st.type}
                        type="button"
                        onClick={() => addSection(st.type)}
                        className="filter-pill"
                        style={{ fontSize: 11.5, padding: "5px 10px" }}
                      >
                        + {st.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Selected Section Editor */}
                {selectedSection && (
                  <div
                    style={{
                      paddingTop: 14,
                      borderTop: "1px solid var(--color-line)",
                      display: "grid",
                      gap: 11,
                    }}
                  >
                    <div
                      className="font-mono"
                      style={{ fontSize: 11, color: "var(--color-foam)", textTransform: "uppercase", letterSpacing: "0.14em" }}
                    >
                      Editing: {selectedSection.type}
                    </div>

                    {selectedSection.type !== "footer" && (
                      <div>
                        <label style={labelStyle}>Eyebrow Tag</label>
                        <input
                          style={inputStyle}
                          value={selectedSection.eyebrow ?? ""}
                          onChange={(e) =>
                            updateSection(selectedSection.id, { eyebrow: e.target.value })
                          }
                        />
                      </div>
                    )}

                    <div>
                      <label style={labelStyle}>
                        {selectedSection.type === "footer" ? "Brand Name" : "Heading"}
                      </label>
                      <input
                        style={inputStyle}
                        value={selectedSection.heading}
                        onChange={(e) =>
                          updateSection(selectedSection.id, { heading: e.target.value })
                        }
                      />
                    </div>

                    {(selectedSection.type === "hero" ||
                      selectedSection.type === "features" ||
                      selectedSection.type === "cta") && (
                      <div>
                        <label style={labelStyle}>Subheading</label>
                        <textarea
                          rows={2}
                          style={{ ...inputStyle, resize: "vertical" }}
                          value={selectedSection.subheading ?? ""}
                          onChange={(e) =>
                            updateSection(selectedSection.id, { subheading: e.target.value })
                          }
                        />
                      </div>
                    )}

                    {(selectedSection.type === "about" || selectedSection.type === "footer") && (
                      <div>
                        <label style={labelStyle}>
                          {selectedSection.type === "footer" ? "Copyright Line" : "Body Text"}
                        </label>
                        <textarea
                          rows={selectedSection.type === "about" ? 4 : 2}
                          style={{ ...inputStyle, resize: "vertical" }}
                          value={selectedSection.body ?? ""}
                          onChange={(e) =>
                            updateSection(selectedSection.id, { body: e.target.value })
                          }
                        />
                      </div>
                    )}

                    {selectedSection.type === "footer" && (
                      <div>
                        <label style={labelStyle}>Contact Email</label>
                        <input
                          style={inputStyle}
                          value={selectedSection.email ?? ""}
                          onChange={(e) =>
                            updateSection(selectedSection.id, { email: e.target.value })
                          }
                        />
                      </div>
                    )}

                    {selectedSection.type === "hero" && (
                      <div>
                        <label style={labelStyle}>Background Image URL (optional)</label>
                        <input
                          style={inputStyle}
                          placeholder="https://... or /cinematic-scroll/burger-stack.webp"
                          value={selectedSection.imageUrl ?? ""}
                          onChange={(e) =>
                            updateSection(selectedSection.id, { imageUrl: e.target.value })
                          }
                        />
                      </div>
                    )}

                    {(selectedSection.type === "hero" || selectedSection.type === "cta") && (
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                        <div>
                          <label style={labelStyle}>Primary Button</label>
                          <input
                            style={inputStyle}
                            value={selectedSection.primaryCtaLabel ?? ""}
                            onChange={(e) =>
                              updateSection(selectedSection.id, { primaryCtaLabel: e.target.value })
                            }
                          />
                        </div>
                        <div>
                          <label style={labelStyle}>Button Link</label>
                          <input
                            style={inputStyle}
                            value={selectedSection.primaryCtaHref ?? ""}
                            onChange={(e) =>
                              updateSection(selectedSection.id, { primaryCtaHref: e.target.value })
                            }
                          />
                        </div>
                      </div>
                    )}

                    {selectedSection.type === "hero" && (
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                        <div>
                          <label style={labelStyle}>Secondary Button</label>
                          <input
                            style={inputStyle}
                            value={selectedSection.secondaryCtaLabel ?? ""}
                            onChange={(e) =>
                              updateSection(selectedSection.id, { secondaryCtaLabel: e.target.value })
                            }
                          />
                        </div>
                        <div>
                          <label style={labelStyle}>Secondary Link</label>
                          <input
                            style={inputStyle}
                            value={selectedSection.secondaryCtaHref ?? ""}
                            onChange={(e) =>
                              updateSection(selectedSection.id, { secondaryCtaHref: e.target.value })
                            }
                          />
                        </div>
                      </div>
                    )}

                    {selectedSection.type === "features" && (
                      <div style={{ display: "grid", gap: 8 }}>
                        <span style={labelStyle}>Feature Cards</span>
                        {(selectedSection.items ?? []).map((card, i) => (
                          <div
                            key={card.id}
                            style={{
                              padding: 10,
                              borderRadius: 10,
                              border: "1px solid var(--color-line)",
                              display: "grid",
                              gap: 6,
                            }}
                          >
                            <input
                              style={inputStyle}
                              value={card.title}
                              onChange={(e) => {
                                const items = [...(selectedSection.items ?? [])];
                                items[i] = { ...card, title: e.target.value };
                                updateSection(selectedSection.id, { items });
                              }}
                            />
                            <textarea
                              rows={2}
                              style={inputStyle}
                              value={card.body}
                              onChange={(e) => {
                                const items = [...(selectedSection.items ?? [])];
                                items[i] = { ...card, body: e.target.value };
                                updateSection(selectedSection.id, { items });
                              }}
                            />
                          </div>
                        ))}
                      </div>
                    )}

                    {selectedSection.type === "stats" && (
                      <div style={{ display: "grid", gap: 8 }}>
                        <span style={labelStyle}>Metrics</span>
                        {(selectedSection.stats ?? []).map((st, i) => (
                          <div key={st.id} style={{ display: "grid", gridTemplateColumns: "90px 1fr", gap: 6 }}>
                            <input
                              style={inputStyle}
                              value={st.value}
                              onChange={(e) => {
                                const stats = [...(selectedSection.stats ?? [])];
                                stats[i] = { ...st, value: e.target.value };
                                updateSection(selectedSection.id, { stats });
                              }}
                            />
                            <input
                              style={inputStyle}
                              value={st.label}
                              onChange={(e) => {
                                const stats = [...(selectedSection.stats ?? [])];
                                stats[i] = { ...st, label: e.target.value };
                                updateSection(selectedSection.id, { stats });
                              }}
                            />
                          </div>
                        ))}
                      </div>
                    )}

                    {selectedSection.type === "faq" && (
                      <div style={{ display: "grid", gap: 8 }}>
                        <span style={labelStyle}>FAQ Items</span>
                        {(selectedSection.faqs ?? []).map((fq, i) => (
                          <div
                            key={fq.id}
                            style={{
                              padding: 10,
                              borderRadius: 10,
                              border: "1px solid var(--color-line)",
                              display: "grid",
                              gap: 6,
                            }}
                          >
                            <input
                              style={inputStyle}
                              value={fq.question}
                              onChange={(e) => {
                                const faqs = [...(selectedSection.faqs ?? [])];
                                faqs[i] = { ...fq, question: e.target.value };
                                updateSection(selectedSection.id, { faqs });
                              }}
                            />
                            <textarea
                              rows={2}
                              style={inputStyle}
                              value={fq.answer}
                              onChange={(e) => {
                                const faqs = [...(selectedSection.faqs ?? [])];
                                faqs[i] = { ...fq, answer: e.target.value };
                                updateSection(selectedSection.id, { faqs });
                              }}
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}

            {leftTab === "theme" && (
              <>
                <div>
                  <span style={labelStyle}>Quick Theme Presets</span>
                  <div style={{ display: "grid", gap: 8 }}>
                    {THEME_PRESETS.map((p) => {
                      const isActive =
                        project.theme.bgColor.toLowerCase() === p.theme.bgColor.toLowerCase() &&
                        project.theme.accentColor.toLowerCase() === p.theme.accentColor.toLowerCase();
                      return (
                        <button
                          key={p.name}
                          type="button"
                          onClick={() => setThemePatch(p.theme)}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            padding: "10px 12px",
                            borderRadius: 10,
                            border: `1px solid ${isActive ? "var(--color-foam)" : "var(--color-line)"}`,
                            background: isActive ? "rgba(139,243,230,0.1)" : "rgba(255,255,255,0.025)",
                            color: isActive ? "var(--color-foam)" : "var(--color-star)",
                            fontSize: 13,
                            fontWeight: isActive ? 600 : 400,
                          }}
                        >
                          <span>{isActive ? `${p.name} ✓` : p.name}</span>
                          <span style={{ display: "flex", gap: 4 }}>
                            {[p.theme.bgColor, p.theme.accentColor, p.theme.accentSecondary].map((c, idx) => (
                              <span
                                key={idx}
                                style={{
                                  width: 14,
                                  height: 14,
                                  borderRadius: 999,
                                  background: c,
                                  border: "1px solid rgba(255,255,255,0.2)",
                                }}
                              />
                            ))}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label style={labelStyle}>Typography Pairing</label>
                  <select
                    style={inputStyle}
                    value={project.theme.fontPair}
                    onChange={(e) =>
                      setThemePatch({ fontPair: e.target.value as BuilderTheme["fontPair"] })
                    }
                  >
                    <option value="bricolage">Bricolage Grotesque + Inter (Modern)</option>
                    <option value="serif">Instrument Serif + Inter (Editorial)</option>
                    <option value="mono">Space Grotesk + Inter (Technical)</option>
                  </select>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  {(
                    [
                      ["bgColor", "Background"],
                      ["surfaceColor", "Surface"],
                      ["accentColor", "Accent 1"],
                      ["accentSecondary", "Accent 2"],
                      ["textColor", "Text"],
                      ["mutedColor", "Muted"],
                    ] as const
                  ).map(([key, lbl]) => (
                    <div key={key}>
                      <label style={labelStyle}>{lbl}</label>
                      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                        <input
                          type="color"
                          value={project.theme[key]}
                          onChange={(e) => setThemePatch({ [key]: e.target.value })}
                          style={{ width: 32, height: 32, border: "none", background: "transparent", cursor: "pointer" }}
                        />
                        <input
                          style={{ ...inputStyle, padding: "6px 8px", fontSize: 12 }}
                          value={project.theme[key]}
                          onChange={(e) => setThemePatch({ [key]: e.target.value })}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {leftTab === "settings" && (
              <>
                <div>
                  <label style={labelStyle}>Website Name</label>
                  <input
                    style={inputStyle}
                    value={project.siteName}
                    onChange={(e) => setProject((p) => ({ ...p, siteName: e.target.value }))}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Navbar Button Text</label>
                  <input
                    style={inputStyle}
                    value={project.navCtaLabel}
                    onChange={(e) => setProject((p) => ({ ...p, navCtaLabel: e.target.value }))}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Navbar Button Link</label>
                  <input
                    style={inputStyle}
                    value={project.navCtaHref}
                    onChange={(e) => setProject((p) => ({ ...p, navCtaHref: e.target.value }))}
                  />
                </div>
                <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "var(--color-star)", cursor: "pointer" }}>
                  <input
                    type="checkbox"
                    checked={project.showNavbar}
                    onChange={(e) => setProject((p) => ({ ...p, showNavbar: e.target.checked }))}
                  />
                  Show sticky navigation bar
                </label>
                <div
                  style={{
                    padding: 12,
                    borderRadius: 10,
                    background: "rgba(139,243,230,0.06)",
                    border: "1px solid var(--color-line)",
                    fontSize: 12.5,
                    color: "var(--color-mist)",
                    lineHeight: 1.55,
                  }}
                >
                  Everything updates live on the right. Click <strong style={{ color: "var(--color-foam)" }}>Download HTML ↓</strong> to get a single ready-to-launch <code>index.html</code> file you can upload directly to Hostinger.
                </div>
              </>
            )}
          </div>
        </aside>

        {/* Right Live Preview Pane */}
        <section
          style={{
            borderRadius: 18,
            border: "1px solid var(--color-line-strong)",
            background: "var(--color-ink-2)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
              padding: "10px 14px",
              borderBottom: "1px solid var(--color-line)",
              background: "rgba(255,255,255,0.02)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span className="foam-dot animate-pulse-dot" />
              <span className="font-mono" style={{ fontSize: 11, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--color-foam)" }}>
                Live Preview
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              {(["desktop", "tablet", "mobile"] as const).map((vp) => (
                <button
                  key={vp}
                  type="button"
                  onClick={() => setViewport(vp)}
                  style={{
                    padding: "4px 10px",
                    borderRadius: 999,
                    fontSize: 11.5,
                    textTransform: "capitalize",
                    background: viewport === vp ? "rgba(139,243,230,0.16)" : "transparent",
                    color: viewport === vp ? "var(--color-foam)" : "var(--color-mist)",
                  }}
                >
                  {vp}
                </button>
              ))}
              <button
                type="button"
                onClick={handleOpenPreviewTab}
                className="btn-secondary btn-sm"
                style={{ fontSize: 11.5, padding: "4px 10px" }}
              >
                Open Tab ↗
              </button>
              <button
                type="button"
                onClick={() => setFullscreen(true)}
                className="btn-secondary btn-sm"
                style={{ fontSize: 11.5, padding: "4px 10px" }}
              >
                Fullscreen
              </button>
            </div>
          </div>

          <div
            style={{
              padding: viewport === "desktop" ? 0 : 18,
              display: "flex",
              justifyContent: "center",
              background: "#050608",
              minHeight: 680,
            }}
          >
            <iframe
              title="ScrollFlow Website Builder Preview"
              srcDoc={previewHtml}
              sandbox="allow-same-origin"
              style={{
                width: previewWidth,
                maxWidth: "100%",
                height: 680,
                border: viewport === "desktop" ? "none" : "1px solid var(--color-line-strong)",
                borderRadius: viewport === "desktop" ? 0 : 16,
                background: project.theme.bgColor,
              }}
            />
          </div>
        </section>
      </div>

      {/* Fullscreen Modal Preview */}
      {fullscreen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            background: "rgba(5,6,8,0.96)",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "12px 20px",
              borderBottom: "1px solid var(--color-line)",
            }}
          >
            <span className="font-mono" style={{ fontSize: 12, color: "var(--color-foam)" }}>
              {project.siteName} — Fullscreen Live Preview
            </span>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                type="button"
                onClick={() => downloadFile("index.html", previewHtml, "text/html")}
                className="btn-primary btn-sm"
              >
                Download HTML ↓
              </button>
              <button
                type="button"
                onClick={() => setFullscreen(false)}
                className="btn-secondary btn-sm"
              >
                Close ×
              </button>
            </div>
          </div>
          <iframe
            title="Fullscreen preview"
            srcDoc={previewHtml}
            sandbox="allow-same-origin"
            style={{ flex: 1, width: "100%", border: "none", background: project.theme.bgColor }}
          />
        </div>
      )}

      <style>{`
        @media (max-width: 980px) {
          .builder-split-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}

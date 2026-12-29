"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { ALL_CATALOG_ITEMS } from "@/data/catalog";

const QUICK_PAGES = [
  { label: "Website Builder (Create New Site)", sub: "Build, preview & export HTML/TSX inside ScrollFlow", href: "/builder", badge: "NEW" },
  { label: "All Templates Library", sub: "Browse & edit 66 templates", href: "/templates", badge: "PAGE" },
  { label: "Skills Hub (25 MIT Sites)", sub: "3D Builder, Cinematic Scroll & Walk-In Skills", href: "/skills", badge: "HUB" },
  { label: "3D Website Builder (8 MIT Sites)", sub: "Big Wave Rider, Hot Sauce, Auvane, Blood Lab...", href: "/3d-builder", badge: "3D" },
  { label: "Cinematic Scroll (10 MIT Sites)", sub: "Emberbun, Ambrel, Coffee Spiral, Stride...", href: "/cinematic-scroll", badge: "SKILL" },
  { label: "Walk-In Skill (7 MIT Sites)", sub: "Bakery Tour, Climbing Gym, Ghost Gallery...", href: "/walk-in", badge: "SKILL" },
  { label: "Interactive Components", sub: "Buttons, navbars, cards, inputs, loaders", href: "/components", badge: "PAGE" },
  { label: "GPU Shaders", sub: "Glass drops, ASCII torus, nebula smoke, particles", href: "/shaders", badge: "PAGE" },
  { label: "Modular Sections", sub: "Footers, CTAs, feature grids, studio contact", href: "/sections", badge: "PAGE" },
  { label: "UI App Screens", sub: "Dashboards, finance, commerce, health", href: "/ui", badge: "PAGE" },
  { label: "ScrollFlow MCP Setup", sub: "Connect Claude Code, Cursor, Codex, VS Code", href: "/mcp", badge: "MCP" },
  { label: "Prompt to Motion eBook", sub: "374 pages · 31 chapters · 36 prompt sheets", href: "/ebook", badge: "BOOK" },
  { label: "Your Account & Saved Edits", sub: "Favorites and saved Live Editor drafts", href: "/account", badge: "USER" },
];

export function CommandSearch() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const openPalette = () => {
    setQuery("");
    setActiveIndex(0);
    setOpen(true);
  };

  const closePalette = () => {
    setOpen(false);
    setQuery("");
    setActiveIndex(0);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => {
          const next = !v;
          setQuery("");
          setActiveIndex(0);
          return next;
        });
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => inputRef.current?.focus(), 20);
    return () => clearTimeout(t);
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return QUICK_PAGES;
    }
    const pageHits = QUICK_PAGES.filter(
      (p) =>
        p.label.toLowerCase().includes(q) || p.sub.toLowerCase().includes(q)
    );
    const itemHits = ALL_CATALOG_ITEMS.filter(
      (i) =>
        i.title.toLowerCase().includes(q) ||
        i.category.toLowerCase().includes(q) ||
        i.kind.toLowerCase().includes(q) ||
        i.description.toLowerCase().includes(q) ||
        i.tags.some((t) => t.toLowerCase().includes(q))
    )
      .slice(0, 14)
      .map((i) => ({
        label: i.title,
        sub: `${i.category} · ${i.description}`,
        href:
          i.kind === "templates"
            ? `/templates/${i.slug}`
            : `/${i.kind}#${i.slug}`,
        badge: i.isWalkIn
          ? "WALK-IN"
          : i.isCinematic
            ? "CINEMATIC"
            : i.is3DBuilder
              ? "3D MIT"
              : i.kind.toUpperCase(),
      }));
    return [...pageHits, ...itemHits];
  }, [query]);

  const goTo = (href: string) => {
    closePalette();
    router.push(href);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, Math.max(0, results.length - 1)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(0, i - 1));
    } else if (e.key === "Enter" && results[activeIndex]) {
      e.preventDefault();
      goTo(results[activeIndex].href);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={openPalette}
        aria-label="Open global search"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 8,
          padding: "6px 11px",
          borderRadius: 9999,
          background: "rgba(255,255,255,0.04)",
          border: "1px solid var(--color-line-strong)",
          color: "var(--color-mist)",
          fontSize: 12.5,
        }}
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="7" />
          <path d="M21 21l-4.35-4.35" strokeLinecap="round" />
        </svg>
        <span
          className="font-mono desktop-only-action"
          style={{ fontSize: 10.5, color: "var(--color-mist)" }}
        >
          ⌘K
        </span>
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label="Global search"
            onClick={closePalette}
            style={{ alignItems: "flex-start", paddingTop: "10vh" }}
          >
            <div
              className="modal-panel"
              style={{ maxWidth: 620, borderRadius: 20, overflow: "hidden" }}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "14px 18px",
                  borderBottom: "1px solid var(--color-line)",
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-foam)" strokeWidth="2">
                  <circle cx="11" cy="11" r="7" />
                  <path d="M21 21l-4.35-4.35" strokeLinecap="round" />
                </svg>
                <input
                  ref={inputRef}
                  type="search"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setActiveIndex(0);
                  }}
                  onKeyDown={handleKeyDown}
                  placeholder="Search templates, Walk-In sites, shaders, components..."
                  style={{
                    flex: 1,
                    background: "transparent",
                    border: "none",
                    outline: "none",
                    color: "var(--color-bone)",
                    fontSize: 15,
                  }}
                />
                <button
                  type="button"
                  onClick={closePalette}
                  className="font-mono"
                  style={{
                    fontSize: 10.5,
                    padding: "3px 7px",
                    borderRadius: 6,
                    border: "1px solid var(--color-line-strong)",
                    color: "var(--color-mist)",
                  }}
                >
                  ESC
                </button>
              </div>

              <div style={{ maxHeight: 400, overflowY: "auto", padding: 8 }}>
                {results.length === 0 ? (
                  <div style={{ padding: "32px 16px", textAlign: "center", color: "var(--color-mist)", fontSize: 14 }}>
                    No results for &ldquo;{query}&rdquo;
                  </div>
                ) : (
                  results.map((r, idx) => (
                    <button
                      key={`${r.href}-${idx}`}
                      type="button"
                      onClick={() => goTo(r.href)}
                      onMouseEnter={() => setActiveIndex(idx)}
                      style={{
                        width: "100%",
                        textAlign: "left",
                        padding: "11px 14px",
                        borderRadius: 12,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 12,
                        background:
                          activeIndex === idx
                            ? "rgba(139, 243, 230, 0.09)"
                            : "transparent",
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 14, fontWeight: 600, color: "var(--color-bone)" }}>
                          {r.label}
                        </div>
                        <div
                          style={{
                            fontSize: 12,
                            color: "var(--color-mist)",
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            maxWidth: 440,
                          }}
                        >
                          {r.sub}
                        </div>
                      </div>
                      <span className="mono-tag" style={{ flexShrink: 0 }}>
                        {r.badge}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

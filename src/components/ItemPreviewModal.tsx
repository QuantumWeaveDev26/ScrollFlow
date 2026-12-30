"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import type { CatalogItem } from "@/data/catalog";
import {demoHtml} from "@/lib/libraryDemos";
import { PreviewArtwork } from "./PreviewArtwork";
import { useAuth } from "./AuthProvider";

interface ItemPreviewModalProps {
  item: CatalogItem | null;
  onClose: () => void;
}

function InteractiveComponentSandbox({ item }: { item: CatalogItem }) {
  const [clickedCount, setClickedCount] = useState(0);
  const [activeNav, setActiveNav] = useState("Work");
  const [inputVal, setInputVal] = useState("");
  const [progress, setProgress] = useState(72);
  const [c0, c1, c2] = item.accent;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: `radial-gradient(75% 75% at 50% 45%, ${c1}30, ${c0} 65%, #07080a 100%)`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: 28,
        gap: 14,
      }}
    >
      <span className="font-mono" style={{ fontSize: 10, color: c2, letterSpacing: "0.18em" }}>
        INTERACTIVE SANDBOX · CLICK TO TEST
      </span>

      {item.category === "Button" ? (
        <button
          type="button"
          onClick={() => setClickedCount((n) => n + 1)}
          style={{
            padding: "14px 32px",
            borderRadius: 9999,
            background: `linear-gradient(110deg, ${c2}, ${c1})`,
            color: "#05070a",
            fontWeight: 800,
            fontSize: 15,
            boxShadow: `0 18px 42px -10px ${c1}bb`,
            transform: clickedCount % 2 === 1 ? "scale(0.97)" : "scale(1)",
            transition: "transform 0.18s ease, box-shadow 0.2s ease",
          }}
        >
          {clickedCount > 0 ? `${item.title} triggered (${clickedCount}) ✓` : `${item.title} →`}
        </button>
      ) : item.category === "Navigation" ? (
        <div
          style={{
            display: "flex",
            gap: 6,
            padding: 6,
            borderRadius: 9999,
            background: "rgba(16,19,24,0.92)",
            border: "1px solid rgba(255,255,255,0.16)",
          }}
        >
          {["Work", "Studio", "Index", "Archive", "Contact"].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveNav(tab)}
              style={{
                padding: "8px 16px",
                borderRadius: 9999,
                fontSize: 13,
                fontWeight: activeNav === tab ? 700 : 500,
                background: activeNav === tab ? c2 : "transparent",
                color: activeNav === tab ? "#05070a" : "#9aa2ad",
                transition: "all 0.2s ease",
              }}
            >
              {tab}
            </button>
          ))}
        </div>
      ) : item.category === "Input" ? (
        <div style={{ width: "100%", maxWidth: 380 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "12px 16px",
              borderRadius: 14,
              background: "rgba(11,13,16,0.94)",
              border: `1.5px solid ${c1}`,
              boxShadow: `0 0 28px -8px ${c1}88`,
            }}
          >
            <input
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder={`Try typing in ${item.title}...`}
              style={{
                flex: 1,
                background: "transparent",
                border: "none",
                outline: "none",
                color: "#f3f5f8",
                fontSize: 14,
              }}
            />
            <span className="font-mono" style={{ fontSize: 11, color: c2 }}>
              {inputVal.length ? `${inputVal.length}ch` : "⌘K"}
            </span>
          </div>
        </div>
      ) : item.category === "Loader" ? (
        <div style={{ width: "100%", maxWidth: 340, textAlign: "center" }}>
          <div className="font-display" style={{ fontSize: 36, fontWeight: 800, color: c2 }}>
            {progress}%
          </div>
          <div style={{ height: 6, borderRadius: 99, background: "rgba(255,255,255,0.1)", overflow: "hidden", marginTop: 10 }}>
            <div style={{ height: "100%", width: `${progress}%`, background: `linear-gradient(90deg, ${c2}, ${c1})`, transition: "width 0.3s ease" }} />
          </div>
          <button
            type="button"
            onClick={() => setProgress((p) => (p >= 100 ? 18 : Math.min(100, p + 18)))}
            className="btn-secondary btn-sm"
            style={{ marginTop: 14 }}
          >
            Step loader →
          </button>
        </div>
      ) : (
        <div
          onClick={() => setClickedCount((n) => n + 1)}
          style={{
            cursor: "pointer",
            width: "100%",
            maxWidth: 340,
            padding: 22,
            borderRadius: 18,
            background: "rgba(16,19,24,0.9)",
            border: `1px solid ${c1}88`,
            boxShadow: `0 24px 50px -16px ${c1}66`,
            transform: clickedCount % 2 === 1 ? "translateY(-4px) scale(1.02)" : "none",
            transition: "transform 0.25s ease",
          }}
        >
          <div className="font-mono" style={{ fontSize: 10, color: c2, letterSpacing: "0.14em" }}>
            {item.category.toUpperCase()} · INTERACTIVE
          </div>
          <div className="font-display" style={{ fontSize: 22, fontWeight: 800, marginTop: 6 }}>
            {item.title}
          </div>
          <p style={{ fontSize: 12.5, color: "#9aa2ad", marginTop: 6, lineHeight: 1.5 }}>
            {clickedCount % 2 === 1
              ? "Active elevated state — click again to toggle rest state."
              : "Click card to toggle interactive elevation state."}
          </p>
        </div>
      )}
    </div>
  );
}

export function ItemPreviewModal({ item, onClose }: ItemPreviewModalProps) {
  if (!item) return null;
  return <ItemPreviewModalBody key={item.id} item={item} onClose={onClose} />;
}

function ItemPreviewModalBody({
  item,
  onClose,
}: {
  item: CatalogItem;
  onClose: () => void;
}) {
  const { favorites, toggleFavorite } = useAuth();
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);
  const [shaderPlaying, setShaderPlaying] = useState(true);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const demo=demoHtml(item.slug)
  const isFav = favorites.includes(item.id);

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(item.prompt);
      setCopied(true);
      fetch("/api/copy-event", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId: item.id }),
      }).catch(() => {});
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setShowPrompt(true);
    }
  };

  const handleDownloadSource = (html=false) => {
    const blob = new Blob([html?demo:item.sourceCode], { type: html?"text/html":"text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = item.slug+(html?".html":".tsx");
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/${item.kind === "templates" ? `templates/${item.slug}` : `${item.kind}#${item.slug}`}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShared(true);
      setTimeout(() => setShared(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-item-title"
      onClick={onClose}
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-media" style={demo?{height:"min(62vh,620px)",aspectRatio:"auto",paddingTop:60}:undefined}>
          <span className="modal-cat-badge">{item.category}</span>
          {item.kind === "shaders" && (
            <button
              type="button"
              onClick={() => setShaderPlaying((p) => !p)}
              style={{
                position: "absolute",
                bottom: 16,
                right: 16,
                zIndex: 6,
                padding: "6px 12px",
                borderRadius: 9999,
                background: "rgba(7,8,10,0.8)",
                border: "1px solid var(--color-line-strong)",
                color: "var(--color-foam)",
                fontFamily: "var(--font-mono)",
                fontSize: 10.5,
              }}
            >
              {shaderPlaying ? "⏸ Pause motion" : "▶ Play motion"}
            </button>
          )}
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close preview"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" />
            </svg>
          </button>
          {demo?<iframe title={item.title+" live demo"} sandbox="allow-scripts allow-forms" style={{width:"100%",height:"100%",border:0}} srcDoc={demo}/>:item.kind === "components" ? (
            <InteractiveComponentSandbox item={item} />
          ) : (
            <PreviewArtwork item={item} animate={shaderPlaying} priority />
          )}
          {!demo && <div className="modal-media-fade" />}
        </div>

        <div className="modal-body">
          <div className="modal-license-pill">Personal &amp; client use</div>
          <h2 id="modal-item-title" className="modal-title">
            {item.title}
          </h2>
          <p className="modal-desc">{item.description}</p>

          <div className="modal-actions">
            <button type="button" onClick={handleCopyPrompt} className="btn-primary">
              {copied ? "Prompt copied ✓" : "Copy the prompt →"}
            </button>
            {demo&&<button type="button" className="btn-secondary" onClick={()=>handleDownloadSource(true)}>Download HTML</button>}<button type="button" onClick={()=>handleDownloadSource()} className="btn-secondary">
              Download source (.tsx)
            </button>
            <Link
              href="/why-scrollflow"
              className="why-video-pill"
              onClick={onClose}
              style={{ padding: "5px 14px 5px 6px" }}
            >
              <span
                className="why-play-circle"
                style={{ width: 28, height: 28, background: "var(--color-bone)" }}
              >
                <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
              <span className="why-video-meta">
                <span className="why-video-title" style={{ fontSize: 12.5 }}>
                  Why ScrollFlow?
                </span>
                <span className="why-video-sub" style={{ fontSize: 10.5 }}>
                  3 min 35 sec watch
                </span>
              </span>
            </Link>
            <button
              type="button"
              onClick={() => toggleFavorite(item.id)}
              className={`btn-icon ${isFav ? "is-active" : ""}`}
              aria-label={isFav ? "Remove from favorites" : "Add to favorites"}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill={isFav ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth="1.9"
              >
                <path d="M12 20.5s-7.5-4.7-9.4-9.2C1.2 8 3.2 4.5 6.8 4.5c2.1 0 3.7 1.1 5.2 2.8 1.5-1.7 3.1-2.8 5.2-2.8 3.6 0 5.6 3.5 4.2 6.8-1.9 4.5-9.4 9.2-9.4 9.2z" />
              </svg>
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="btn-icon"
              aria-label="Copy link"
              title={shared ? "Link copied!" : "Copy link"}
            >
              {shared ? "✓" : "↗"}
            </button>
          </div>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
            <p style={{ fontSize: 12.5, color: "var(--color-dim)" }}>
              Open access — ready for Claude, Cursor, Codex, and v0.
            </p>
            <button
              type="button"
              onClick={() => setShowPrompt((v) => !v)}
              style={{
                fontSize: 12.5,
                color: "var(--color-foam)",
                fontFamily: "var(--font-mono)",
              }}
            >
              {showPrompt ? "Hide prompt ▲" : "Inspect full prompt ▼"}
            </button>
          </div>

          <div className="tag-row">
            {item.tags.map((tag) => (
              <span key={tag} className="mono-tag">
                {tag}
              </span>
            ))}
          </div>

          {showPrompt && (
            <div className="prompt-code-box">
              <div className="prompt-code-head">
                <span>REBUILD PROMPT — {item.slug}.prompt.txt</span>
                <button type="button" onClick={handleCopyPrompt} style={{ color: "var(--color-foam)" }}>
                  {copied ? "Copied ✓" : "Copy"}
                </button>
              </div>
              <pre className="prompt-code-pre">{item.prompt}</pre>
            </div>
          )}

          <div style={{ marginTop: 24, paddingTop: 20, borderTop: "1px solid var(--color-line)" }}>
            <div className="st-eyebrow" style={{ marginBottom: 12 }}>
              From prompt to live site
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
              {[
                { n: "01", t: "Copy the prompt", d: "Grab the structured prompt or starter TSX source above." },
                { n: "02", t: "Paste into your AI", d: "Drop into Claude, Cursor, Codex, or v0 with your brand copy." },
                { n: "03", t: "Ship on your stack", d: "Deploy directly to Hostinger or any Next.js host." },
              ].map((step) => (
                <div
                  key={step.n}
                  style={{
                    padding: 14,
                    borderRadius: 12,
                    background: "rgba(255,255,255,0.025)",
                    border: "1px solid var(--color-line)",
                  }}
                >
                  <span className="font-mono" style={{ fontSize: 11, color: "var(--color-foam)" }}>
                    {step.n}
                  </span>
                  <div style={{ fontSize: 13.5, fontWeight: 600, marginTop: 4 }}>{step.t}</div>
                  <p style={{ fontSize: 12, color: "var(--color-mist)", marginTop: 4, lineHeight: 1.5 }}>
                    {step.d}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

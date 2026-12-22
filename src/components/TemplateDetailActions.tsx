"use client";

import React, { useState } from "react";
import type { CatalogItem } from "@/data/catalog";
import { useAuth } from "./AuthProvider";

export function TemplateDetailActions({ item }: { item: CatalogItem }) {
  const { favorites, toggleFavorite } = useAuth();
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [shared, setShared] = useState(false);
  const [activeTab, setActiveTab] = useState<"prompt" | "source">("prompt");

  const isFav = favorites.includes(item.id);

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(item.prompt);
      setCopiedPrompt(true);
      fetch("/api/copy-event", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId: item.id }),
      }).catch(() => {});
      setTimeout(() => setCopiedPrompt(false), 2400);
    } catch {
      // ignore
    }
  };

  const handleCopySource = async () => {
    try {
      await navigator.clipboard.writeText(item.sourceCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2400);
    } catch {
      // ignore
    }
  };

  const handleDownloadSource = () => {
    const blob = new Blob([item.sourceCode], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${item.slug}.tsx`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setShared(true);
      setTimeout(() => setShared(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div>
      <div className="modal-actions" style={{ marginTop: 24 }}>
        <button type="button" onClick={handleCopyPrompt} className="btn-primary">
          {copiedPrompt ? "Prompt copied ✓" : "Copy the prompt →"}
        </button>
        <button type="button" onClick={handleDownloadSource} className="btn-secondary">
          Download source (.tsx)
        </button>
        <button
          type="button"
          onClick={() => toggleFavorite(item.id)}
          className={`btn-icon ${isFav ? "is-active" : ""}`}
          aria-label={isFav ? "Remove from favorites" : "Save to favorites"}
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
          {shared ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-foam)" strokeWidth="2">
              <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
              <path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71" strokeLinecap="round" />
              <path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71" strokeLinecap="round" />
            </svg>
          )}
        </button>
      </div>

      {/* Live Prompt / Source Code Switcher */}
      <div className="prompt-code-box" style={{ marginTop: 22 }}>
        <div className="prompt-code-head">
          <div style={{ display: "flex", gap: 8 }}>
            <button
              type="button"
              onClick={() => setActiveTab("prompt")}
              style={{
                padding: "4px 10px",
                borderRadius: 9999,
                background: activeTab === "prompt" ? "rgba(139,243,230,0.16)" : "transparent",
                color: activeTab === "prompt" ? "var(--color-foam)" : "var(--color-mist)",
                fontWeight: 700,
              }}
            >
              AI Rebuild Prompt
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("source")}
              style={{
                padding: "4px 10px",
                borderRadius: 9999,
                background: activeTab === "source" ? "rgba(139,243,230,0.16)" : "transparent",
                color: activeTab === "source" ? "var(--color-foam)" : "var(--color-mist)",
                fontWeight: 700,
              }}
            >
              Starter Source ({item.slug}.tsx)
            </button>
          </div>
          <button
            type="button"
            onClick={activeTab === "prompt" ? handleCopyPrompt : handleCopySource}
            style={{ color: "var(--color-foam)", fontWeight: 700 }}
          >
            {activeTab === "prompt"
              ? copiedPrompt
                ? "Copied ✓"
                : "Copy prompt"
              : copiedCode
                ? "Copied ✓"
                : "Copy source"}
          </button>
        </div>
        <pre className="prompt-code-pre" style={{ maxHeight: 320 }}>
          {activeTab === "prompt" ? item.prompt : item.sourceCode}
        </pre>
      </div>
    </div>
  );
}

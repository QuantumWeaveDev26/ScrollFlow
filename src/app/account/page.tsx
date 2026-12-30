"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { SiteShell } from "@/components/SiteShell";
import { useAuth } from "@/components/AuthProvider";
import { ALL_CATALOG_ITEMS, type CatalogItem } from "@/data/catalog";
import { PreviewArtwork } from "@/components/PreviewArtwork";
import { ItemPreviewModal } from "@/components/ItemPreviewModal";

interface SavedDraft {
  id: string;
  templateSlug: string;
  brandTitle: string;
  headline: string;
  accentColor: string;
  builderState?: unknown;
  updatedAt: string;
}

export default function AccountPage() {
  const { user, loading, favorites, logout } = useAuth();
  const [selected, setSelected] = useState<CatalogItem | null>(null);
  const [drafts, setDrafts] = useState<SavedDraft[]>([]);

  useEffect(() => {
    fetch("/api/custom-templates", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data?.edits)) setDrafts(data.edits);
      })
      .catch(() => {});
  }, []);

  const deleteDraft = async (id: string) => {
    setDrafts((prev) => prev.filter((d) => d.id !== id));
    await fetch(`/api/custom-templates?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    }).catch(() => {});
  };

  const savedItems = ALL_CATALOG_ITEMS.filter((item) =>
    favorites.includes(item.id)
  );

  return (
    <SiteShell>
      <section style={{ padding: "72px 0 112px" }}>
        <div className="st-container">
          <div className="section-header-row" style={{ marginBottom: 40 }}>
            <div>
              <div className="st-eyebrow">Your workspace</div>
              <h1 className="st-section-title" style={{ marginTop: 10 }}>
                {loading
                  ? "Loading..."
                  : user
                    ? `Welcome, ${user.name}`
                    : "Saved Workspace"}
              </h1>
              <p className="st-lead" style={{ marginTop: 8 }}>
                {user
                  ? `${user.email} · Open Access Member`
                  : "Sign in to sync your saved favorites and edited template drafts."}
              </p>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              {user ? (
                <button type="button" onClick={logout} className="btn-secondary btn-sm">
                  Log out
                </button>
              ) : (
                <Link href="/login" className="btn-primary btn-sm">
                  Log in / Sign up
                </Link>
              )}
            </div>
          </div>

          {/* Saved Custom Template Drafts */}
          <div style={{ marginBottom: 56 }}>
            <div className="st-eyebrow" style={{ marginBottom: 16 }}>
              Saved Websites &amp; Drafts ({drafts.length})
            </div>
            {drafts.length === 0 ? (
              <div className="form-card" style={{ padding: "28px 24px" }}>
                <p style={{ fontSize: 14.5, color: "var(--color-mist)" }}>
                  No saved editor drafts yet. Create a new site in the{" "}
                  <Link href="/builder" style={{ color: "var(--color-foam)" }}>
                    Website Builder
                  </Link>{" "}
                  or open any template and click{" "}
                  <strong style={{ color: "var(--color-bone)" }}>Save Draft</strong>{" "}
                  to store your brand variations here.
                </p>
              </div>
            ) : (
              <div className="catalog-grid">
                {drafts.map((d) => {
                  const isBuilderProject =
                    Boolean(d.builderState) || d.templateSlug.startsWith("builder-");
                  const reopenHref = isBuilderProject
                    ? `/builder?mode=studio&edit=${encodeURIComponent(d.id)}`
                    : `/templates/${d.templateSlug}?edit=${encodeURIComponent(d.id)}`;
                  return (
                    <div key={d.id} className="form-card" style={{ padding: 20 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                        <span className="mono-tag">
                          {isBuilderProject ? "BUILDER PROJECT" : d.templateSlug}
                        </span>
                        <span
                          style={{
                            width: 12,
                            height: 12,
                            borderRadius: 99,
                            background: d.accentColor || "var(--color-foam)",
                          }}
                        />
                      </div>
                      <h3 className="font-display" style={{ fontSize: 20, fontWeight: 700, marginTop: 12 }}>
                        {d.brandTitle || d.templateSlug}
                      </h3>
                      <p style={{ fontSize: 13, color: "var(--color-mist)", marginTop: 4 }}>
                        {d.headline}
                      </p>
                      <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
                        <Link href={reopenHref} className="btn-primary btn-sm">
                          {isBuilderProject ? "Reopen in Builder →" : "Re-open in Editor →"}
                        </Link>
                        <button
                          type="button"
                          onClick={() => deleteDraft(d.id)}
                          className="btn-secondary btn-sm"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Saved Favorites */}
          <div className="st-eyebrow" style={{ marginBottom: 18 }}>
            Saved Favorites ({savedItems.length})
          </div>

          {savedItems.length === 0 ? (
            <div className="form-card" style={{ textAlign: "center", padding: "56px 24px" }}>
              <p className="st-lead">
                You haven&apos;t saved any items yet. Click the heart icon on any
                template, component, shader, section, or UI screen to bookmark it
                here.
              </p>
              <Link href="/templates" className="btn-primary btn-sm" style={{ marginTop: 20 }}>
                Browse the library →
              </Link>
            </div>
          ) : (
            <div className="catalog-grid">
              {savedItems.map((item) =>
                item.kind === "templates" ? (
                  <Link
                    key={item.id}
                    href={`/templates/${item.slug}`}
                    prefetch={false}
                    className="st-card"
                  >
                    <span className="card-glow" aria-hidden="true" />
                    <div className="st-card-media">
                      <div className="st-card-media-inner">
                        <PreviewArtwork item={item} />
                      </div>
                      <span className="st-card-preview-pill">Edit Template →</span>
                    </div>
                    <div className="st-card-body">
                      <div>
                        <h3 className="st-card-title">{item.title}</h3>
                        <div className="st-card-category">{item.category}</div>
                      </div>
                      <span className="badge-open">Saved</span>
                    </div>
                  </Link>
                ) : (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelected(item)}
                    className="st-card"
                  >
                    <span className="card-glow" aria-hidden="true" />
                    <div className="st-card-media">
                      <div className="st-card-media-inner">
                        <PreviewArtwork item={item} />
                      </div>
                      <span className="st-card-preview-pill">Preview →</span>
                    </div>
                    <div className="st-card-body">
                      <div>
                        <h3 className="st-card-title">{item.title}</h3>
                        <div className="st-card-category">{item.category}</div>
                      </div>
                      <span className="badge-open">Saved</span>
                    </div>
                  </button>
                )
              )}
            </div>
          )}
        </div>
      </section>
      <ItemPreviewModal item={selected} onClose={() => setSelected(null)} />
    </SiteShell>
  );
}

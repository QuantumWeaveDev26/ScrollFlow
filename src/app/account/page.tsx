"use client";

import React, { useState } from "react";
import Link from "next/link";
import { SiteShell } from "@/components/SiteShell";
import { useAuth } from "@/components/AuthProvider";
import { ALL_CATALOG_ITEMS, type CatalogItem } from "@/data/catalog";
import { PreviewArtwork } from "@/components/PreviewArtwork";
import { ItemPreviewModal } from "@/components/ItemPreviewModal";

export default function AccountPage() {
  const { user, loading, favorites, logout } = useAuth();
  const [selected, setSelected] = useState<CatalogItem | null>(null);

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
                    : "Saved Library"}
              </h1>
              <p className="st-lead" style={{ marginTop: 8 }}>
                {user
                  ? `${user.email} · Open Access Member`
                  : "Sign in to sync your saved templates, components, and shaders across devices."}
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

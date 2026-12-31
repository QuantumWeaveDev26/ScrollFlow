"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { CatalogItem, CatalogKind } from "@/data/catalog";
import { PreviewArtwork } from "./PreviewArtwork";
import { ItemPreviewModal } from "./ItemPreviewModal";

interface CrossLink {
  label: string;
  href: string;
}

interface CatalogSectionProps {
  id?: string;
  eyebrow: string;
  title: string;
  description?: string;
  kind: CatalogKind;
  items: CatalogItem[];
  categories?: string[];
  crossLinks?: CrossLink[];
  showSort?: boolean;
  showSearch?: boolean;
  showStudioCard?: boolean;
  maxItems?: number;
  footerCtaLabel?: string;
  footerCtaHref?: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
}

type SortMode = "Featured" | "Popular" | "Recent";

export function CatalogSection({
  id,
  eyebrow,
  title,
  description,
  kind,
  items,
  categories,
  crossLinks,
  showSort = false,
  showSearch = false,
  showStudioCard = false,
  maxItems,
  footerCtaLabel,
  footerCtaHref,
  secondaryCtaLabel,
  secondaryCtaHref,
}: CatalogSectionProps) {
  const [activeCategory, setActiveCategory] = useState("All");
  const [sortMode, setSortMode] = useState<SortMode>("Featured");
  const [query, setQuery] = useState("");
  const [selectedItem, setSelectedItem] = useState<CatalogItem | null>(null);

  // Support deep-link URL hash (e.g., #lens-drops)
  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.replace(/^#/, "");
      if (!hash) return;
      const match = items.find(
        (i) => i.slug === hash || `sh-${i.slug}` === hash || i.id === hash
      );
      if (match) setSelectedItem(match);
    };
    const raf = requestAnimationFrame(syncFromHash);
    window.addEventListener("hashchange", syncFromHash);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("hashchange", syncFromHash);
    };
  }, [items]);

  const filteredItems = useMemo(() => {
    let list = items;
    if (activeCategory !== "All") {
      list = list.filter(
        (item) => activeCategory === "Rebuilt 3D" ? !item.githubUrl || item.isCinematic : activeCategory === "Original motion" ? item.githubUrl && !item.isCinematic : item.category.toLowerCase() === activeCategory.toLowerCase()
      );
    }
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    const sorted = [...list];
    if (sortMode === "Popular") {
      sorted.sort((a, b) => b.popularity - a.popularity);
    } else if (sortMode === "Recent") {
      sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    } else {
      sorted.sort((a, b) => a.featuredRank - b.featuredRank);
    }
    return maxItems && activeCategory === "All" && !query.trim()
      ? sorted.slice(0, maxItems)
      : sorted;
  }, [items, activeCategory, query, sortMode, maxItems]);

  const openModal = (item: CatalogItem) => {
    setSelectedItem(item);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `#${item.slug}`);
    }
  };

  const closeModal = () => {
    setSelectedItem(null);
    if (typeof window !== "undefined" && window.location.hash) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  };

  return (
    <section id={id} className="catalog-section">
      <div className="st-container">
        {description ? (
          <div className="section-header-split">
            <div>
              <div className="st-eyebrow">{eyebrow}</div>
              <h2 className="st-section-title" style={{ marginTop: 12 }}>
                {title}
              </h2>
            </div>
            <p className="st-lead">{description}</p>
          </div>
        ) : (
          <div className="section-header-row">
            <div>
              <div className="st-eyebrow">{eyebrow}</div>
              <h2 className="st-section-title" style={{ marginTop: 12 }}>
                {title}
              </h2>
            </div>
            {showSort && (
              <div className="segmented-control" role="tablist" aria-label="Sort library">
                {(["Featured", "Popular", "Recent"] as SortMode[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    role="tab"
                    aria-selected={sortMode === mode}
                    onClick={() => setSortMode(mode)}
                    className={`segmented-btn ${sortMode === mode ? "is-active" : ""}`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {(categories || crossLinks || showSearch) && (
          <div className="filter-bar">
            {showSearch && (
              <div className="search-input-wrap">
                <svg
                  className="search-input-icon"
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="M21 21l-4.35-4.35" strokeLinecap="round" />
                </svg>
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={`Search ${kind}...`}
                  className="search-input"
                  aria-label={`Search ${kind}`}
                />
              </div>
            )}

            {categories && (
              <button
                type="button"
                onClick={() => setActiveCategory("All")}
                className={`filter-pill ${activeCategory === "All" ? "is-active" : ""}`}
              >
                All
              </button>
            )}

            {crossLinks?.map((cl) => (
              <Link key={cl.href} href={cl.href} className="filter-pill is-crosslink">
                {cl.label}
              </Link>
            ))}

            {categories
              ?.filter((cat) => cat !== "All")
              .map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`filter-pill ${activeCategory === cat ? "is-active" : ""}`}
                >
                  {cat}
                </button>
              ))}
          </div>
        )}

        {filteredItems.length === 0 ? (
          <div
            style={{
              padding: "64px 24px",
              textAlign: "center",
              borderRadius: 16,
              border: "1px solid var(--color-line)",
              background: "var(--color-ink-2)",
            }}
          >
            <p className="st-lead">No items matched your current filter.</p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory("All");
                setQuery("");
              }}
              className="btn-secondary btn-sm"
              style={{ marginTop: 14 }}
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="catalog-grid">
            {filteredItems.map((item, idx) => {
              const cardContent = (
                <>
                  <div className="st-card-media" data-kind={kind}>
                    <span className="card-glow" aria-hidden="true" />
                    <div className="st-card-media-inner">
                      <PreviewArtwork item={item} priority={idx < 6} />
                    </div>
                    <span className="st-card-preview-pill">{kind==="templates"?"Use template →":"Preview →"}</span>
                  </div>
                  <div className="st-card-body">
                    <div>
                      <h3 className="st-card-title">{item.title}</h3>
                      <div className="st-card-category">{item.category}{item.kind==="templates" && (item.githubUrl && !item.isCinematic ? " · Original motion" : " · Rebuilt 3D")}</div>
                    </div>
                    <span className={item.is3D ? "badge-3d" : "badge-open"}>
                      {item.isWalkIn
                        ? "Walk-In"
                        : item.isCinematic
                          ? "Cinematic"
                          : item.is3DBuilder
                            ? "3D MIT"
                            : item.is3D
                              ? "3D"
                              : "Open"}
                    </span>
                  </div>
                </>
              );

              const cardNode =
                kind === "templates" ? (
                  <Link
                    key={item.id}
                    href={`/templates/${item.slug}#edit`}
                    prefetch={false}
                    className="st-card"
                  >
                    {cardContent}
                  </Link>
                ) : (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => openModal(item)}
                    className="st-card"
                  >
                    {cardContent}
                  </button>
                );

              // Insert embedded Studio Promo Card at slot 6 on homepage Templates grid
              if (showStudioCard && activeCategory === "All" && !query && idx === 5) {
                return (
                  <React.Fragment key={`${item.id}-with-studio`}>
                    <div className="studio-promo-card">
                      <div>
                        <span className="st-eyebrow">The Studio</span>
                        <h3>Want a one-of-a-kind site built for you?</h3>
                        <p>
                          Client work from the team behind ScrollFlow — never
                          published to the library.
                        </p>
                      </div>
                      <div>
                        <Link href="/contact" className="btn-primary btn-sm">
                          Start a project →
                        </Link>
                      </div>
                    </div>
                    {cardNode}
                  </React.Fragment>
                );
              }

              return cardNode;
            })}
          </div>
        )}

        {(footerCtaLabel || secondaryCtaLabel) && (
          <div className="section-footer-cta">
            {footerCtaLabel && footerCtaHref && (
              <Link href={footerCtaHref} className="btn-secondary">
                {footerCtaLabel}
              </Link>
            )}
            {secondaryCtaLabel && secondaryCtaHref && (
              <Link href={secondaryCtaHref} className="btn-primary">
                {secondaryCtaLabel}
              </Link>
            )}
          </div>
        )}
      </div>

      <ItemPreviewModal item={selectedItem} onClose={closeModal} />
    </section>
  );
}

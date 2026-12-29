"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "./AuthProvider";
import { CommandSearch } from "./CommandSearch";

const NAV_ITEMS = [
  { label: "Library", href: "/templates" },
  { label: "Walk-In", href: "/walk-in" },
  { label: "Cinematic", href: "/cinematic-scroll", isNew: true },
  { label: "Components", href: "/components" },
  { label: "Shaders", href: "/shaders" },
  { label: "Sections", href: "/sections" },
  { label: "UI", href: "/ui" },
  { label: "MCP", href: "/mcp" },
  { label: "eBook", href: "/ebook" },
  { label: "FAQ", href: "/faq" },
  { label: "Contact", href: "/contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, favorites, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="st-header glass">
      <div className="st-container st-header-inner">
        <Link href="/" className="brand-link" aria-label="ScrollFlow home">
          <span className="brand-mark">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.svg" alt="" width={32} height={32} />
          </span>
          <span className="brand-wordmark">
            <span>scroll</span>
            <span>flow</span>
          </span>
        </Link>

        <nav className="st-nav" aria-label="Primary">
          {NAV_ITEMS.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/" && pathname?.startsWith(item.href + "/"));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`st-nav-link ${active ? "is-active" : ""}`}
              >
                {item.label}
                {item.isNew && <span className="nav-new-badge">NEW</span>}
              </Link>
            );
          })}
        </nav>

        <div className="st-header-actions">
          <CommandSearch />
          {user ? (
            <>
              <Link href="/account" className="st-nav-link desktop-only-action">
                {user.name.split(" ")[0]} ({favorites.length})
              </Link>
              <button
                type="button"
                onClick={logout}
                className="btn-secondary btn-sm desktop-only-action"
              >
                Log out
              </button>
            </>
          ) : (
            <Link href="/login" className="st-nav-link desktop-only-action">
              Log in
            </Link>
          )}
          <Link href="/builder" className="btn-primary btn-sm desktop-only-action">
            + Create Website
          </Link>
          <button
            type="button"
            className="mobile-menu-btn"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="mobile-drawer">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="st-nav-link"
              onClick={() => setMobileOpen(false)}
            >
              {item.label}
              {item.isNew && <span className="nav-new-badge">NEW</span>}
            </Link>
          ))}
          <Link
            href={user ? "/account" : "/login"}
            className="st-nav-link"
            onClick={() => setMobileOpen(false)}
          >
            {user ? `Account (${user.email})` : "Log in"}
          </Link>
          {user && (
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                logout();
              }}
              className="st-nav-link"
              style={{ textAlign: "left" }}
            >
              Log out
            </button>
          )}
          <Link
            href="/templates"
            className="btn-primary btn-sm"
            style={{ marginTop: 8 }}
            onClick={() => setMobileOpen(false)}
          >
            Browse Library →
          </Link>
        </div>
      )}
    </header>
  );
}

"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";

export function Footer() {
  const path = usePathname();
  return (
    <footer className="st-footer">
      {path === "/faq" && (
        <section className="newsletter-band tide-glow grain">
          <div className="st-container newsletter-inner">
            <div className="st-eyebrow">Learn with BrandMint</div>
            <h2 className="newsletter-title">
              AI <span className="text-tide">Campus</span>
            </h2>
            <p className="st-lead" style={{ maxWidth: 520 }}>
              Explore AI tools, follow practical tutorials and build your next
              project.
            </p>
            <a
              className="btn-primary"
              href="https://hybridai.in/"
              target="_blank"
              rel="noreferrer"
            >
              Explore AI Campus ↗
            </a>
          </div>
        </section>
      )}
      {/* Lower 4-Column Footer */}
      <div className="st-container">
        <div className="footer-grid">
          <div>
            <Link href="/" className="brand-link">
              <span className="brand-mark">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/logo.svg" alt="" width={32} height={32} />
              </span>
              <span className="brand-wordmark">
                <span>scroll</span>
                <span>flow</span>
              </span>
            </Link>
            <p
              style={{
                marginTop: 16,
                maxWidth: 310,
                fontSize: 14,
                lineHeight: 1.65,
                color: "var(--color-mist)",
              }}
            >
              A curated library of scroll-driven website prompts. Copy, paste,
              launch.
            </p>
            <div className="social-row">
              <a
                href="https://www.instagram.com/brandmintai/"
                target="_blank"
                rel="noreferrer"
                className="social-btn"
                aria-label="Instagram"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle
                    cx="17.5"
                    cy="6.5"
                    r="1"
                    fill="currentColor"
                    stroke="none"
                  />
                </svg>
              </a>
              <a
                href="https://x.com/brandmintai"
                target="_blank"
                rel="noreferrer"
                className="social-btn"
                aria-label="X"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://www.youtube.com/@BrandmintAi"
                target="_blank"
                rel="noreferrer"
                className="social-btn"
                aria-label="YouTube"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <rect x="2.5" y="5.5" width="19" height="13" rx="3.5" />
                  <path
                    d="M10 9.5l5 2.5-5 2.5v-5z"
                    fill="currentColor"
                    stroke="none"
                  />
                </svg>
              </a>
              <a
                href="https://www.linkedin.com/company/brandmintai-pvt-ltd/"
                target="_blank"
                rel="noreferrer"
                className="social-btn"
                aria-label="BrandMint LinkedIn"
              >
                <strong>in</strong>
              </a>
              <a
                href="mailto:team.brandmint@gmail.com"
                className="social-btn"
                aria-label="Email support"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <rect x="3" y="5" width="18" height="14" rx="2.5" />
                  <path
                    d="M4 7l8 6 8-6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
            </div>
          </div>

          <div>
            <div className="footer-col-title">Library</div>
            <ul className="footer-links">
              <li>
                <Link href="/templates">All Templates</Link>
              </li>
              <li>
                <Link href="/skills">Skills Hub (MIT)</Link>
              </li>
              <li>
                <Link href="/3d-builder">3D Website Builder</Link>
              </li>
              <li>
                <Link href="/walk-in">Walk-In Skill</Link>
              </li>
              <li>
                <Link href="/cinematic-scroll">Cinematic Scroll</Link>
              </li>
              <li>
                <Link href="/free">Starter Templates</Link>
              </li>
              <li>
                <Link href="/components">Components</Link>
              </li>
              <li>
                <Link href="/shaders">Shaders</Link>
              </li>
              <li>
                <Link href="/sections">Sections</Link>
              </li>
              <li>
                <Link href="/ui">UI Screens</Link>
              </li>
            </ul>
          </div>

          <div>
            <div className="footer-col-title">Product</div>
            <ul className="footer-links">
              <li>
                <Link href="/builder">Website Builder</Link>
              </li>
              <li>
                <Link href="/mcp">ScrollFlow MCP</Link>
              </li>
              <li>
                <Link href="/ebook">eBook</Link>
              </li>
              <li>
                <Link href="/why-scrollflow">Why ScrollFlow?</Link>
              </li>
              <li>
                <Link href="/faq">FAQ</Link>
              </li>
            </ul>
          </div>

          <div>
            <div className="footer-col-title">Company</div>
            <ul className="footer-links">
              <li>
                <Link href="/contact">Contact</Link>
              </li>
              <li>
                <a href="https://brandmintai.io/">BrandMint AI ↗</a>
              </li>
              <li>
                <a href="https://hybridai.in/">AI Campus ↗</a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Giant Watermark Wordmark */}
      <div className="footer-watermark" aria-hidden="true">
        scrollflow
      </div>

      <div className="st-container">
        <div className="footer-bottom">
          <span>© 2026 ScrollFlow. All rights reserved.</span>
          <span
            className="font-mono"
            style={{
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              fontSize: 11,
            }}
          >
            Made for people who ship
          </span>
        </div>
      </div>
    </footer>
  );
}

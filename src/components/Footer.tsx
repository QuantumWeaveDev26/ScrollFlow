"use client";

import React, { useState } from "react";
import Link from "next/link";

export function Footer() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("loading");
    setMessage("");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setMessage(data.error || "Please enter a valid email address.");
      } else {
        setStatus("done");
        setMessage(data.message || "You're on the list — see you Friday.");
        setEmail("");
      }
    } catch {
      setStatus("error");
      setMessage("Could not subscribe right now. Please try again.");
    }
  };

  return (
    <footer className="st-footer">
      {/* Upper Newsletter CTA Band */}
      <section className="newsletter-band tide-glow grain">
        <svg
          className="newsletter-wave"
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="footwave" x1="0" y1="0" x2="1200" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#8bf3e6" stopOpacity="0" />
              <stop offset="0.5" stopColor="#46b7ff" stopOpacity="1" />
              <stop offset="1" stopColor="#2e7dff" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M0 60 C 150 20, 300 100, 450 60 S 750 20, 900 60 1200 60 1200 60"
            stroke="url(#footwave)"
            strokeWidth="1.5"
          />
        </svg>

        <div className="st-container newsletter-inner">
          <div className="st-eyebrow" style={{ justifyContent: "center" }}>
            Start shipping today
          </div>
          <h2 className="newsletter-title">
            Ride the <span className="text-tide">flow.</span>
          </h2>
          <p className="st-lead">
            Join 26,000+ builders shipping cinematic sites. New prompts every
            Friday — start today.
          </p>

          <form onSubmit={handleSubscribe} className="newsletter-form">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@email.com"
              aria-label="Email address"
              className="newsletter-input"
            />
            <button
              type="submit"
              disabled={status === "loading"}
              className="btn-primary"
            >
              {status === "loading" ? "Subscribing..." : "Subscribe newsletter"}
            </button>
          </form>

          {message ? (
            <p
              style={{
                fontSize: 13,
                color: status === "error" ? "#ff7b8a" : "var(--color-foam)",
              }}
            >
              {message}
            </p>
          ) : (
            <p style={{ fontSize: 12.5, color: "var(--color-dim)" }}>
              No spam. One email when fresh prompts drop.
            </p>
          )}
        </div>
      </section>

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
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="social-btn"
                aria-label="Instagram"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                </svg>
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                className="social-btn"
                aria-label="X"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                className="social-btn"
                aria-label="YouTube"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="2.5" y="5.5" width="19" height="13" rx="3.5" />
                  <path d="M10 9.5l5 2.5-5 2.5v-5z" fill="currentColor" stroke="none" />
                </svg>
              </a>
              <a
                href="mailto:hello@scrollflow.app"
                className="social-btn"
                aria-label="Email support"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="3" y="5" width="18" height="14" rx="2.5" />
                  <path d="M4 7l8 6 8-6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
            </div>
          </div>

          <div>
            <div className="footer-col-title">Library</div>
            <ul className="footer-links">
              <li><Link href="/templates">All Templates</Link></li>
              <li><Link href="/skills">Skills Hub (MIT)</Link></li>
              <li><Link href="/3d-builder">3D Website Builder</Link></li>
              <li><Link href="/walk-in">Walk-In Skill</Link></li>
              <li><Link href="/cinematic-scroll">Cinematic Scroll</Link></li>
              <li><Link href="/free">Starter Templates</Link></li>
              <li><Link href="/components">Components</Link></li>
              <li><Link href="/shaders">Shaders</Link></li>
              <li><Link href="/sections">Sections</Link></li>
              <li><Link href="/ui">UI Screens</Link></li>
            </ul>
          </div>

          <div>
            <div className="footer-col-title">Product</div>
            <ul className="footer-links">
              <li><Link href="/builder">Website Builder</Link></li>
              <li><Link href="/mcp">ScrollFlow MCP</Link></li>
              <li><Link href="/ebook">eBook</Link></li>
              <li><Link href="/why-scrollflow">Why ScrollFlow?</Link></li>
              <li><Link href="/faq">FAQ</Link></li>
            </ul>
          </div>

          <div>
            <div className="footer-col-title">Company</div>
            <ul className="footer-links">
              <li><Link href="/contact">Contact</Link></li>
              <li><Link href="/terms">Terms &amp; Conditions</Link></li>
              <li><Link href="/privacy">Privacy Policy</Link></li>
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
          <span className="font-mono" style={{ letterSpacing: "0.14em", textTransform: "uppercase", fontSize: 11 }}>
            Made for people who ship
          </span>
        </div>
      </div>
    </footer>
  );
}

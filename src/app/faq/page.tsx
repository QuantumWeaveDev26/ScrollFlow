"use client";

import React, { useState } from "react";
import Link from "next/link";
import { SiteShell } from "@/components/SiteShell";
import { FAQ_ITEMS } from "@/data/content";

export default function FaqPage() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <SiteShell>
      <div className="st-container">
        <div className="faq-layout">
          <div className="faq-sticky">
            <div className="st-eyebrow">FAQ</div>
            <h1 className="st-section-title" style={{ marginTop: 12 }}>
              Questions, <span className="text-tide">answered.</span>
            </h1>
            <p className="st-lead" style={{ marginTop: 14, marginBottom: 26 }}>
              Everything you need to know about the library, AI workflows,
              client licensing, and connecting Scrolltide MCP.
            </p>
            <Link href="/contact" className="btn-secondary btn-sm">
              Talk to us →
            </Link>
          </div>

          <div>
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div key={item.question} className="accordion-item">
                  <button
                    type="button"
                    className="accordion-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                  >
                    <span>{item.question}</span>
                    <span
                      style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: 18,
                        color: isOpen ? "var(--color-foam)" : "var(--color-mist)",
                      }}
                    >
                      {isOpen ? "−" : "+"}
                    </span>
                  </button>
                  {isOpen && <div className="accordion-body">{item.answer}</div>}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </SiteShell>
  );
}

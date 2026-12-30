"use client";

import React, { useState } from "react";
import { SiteShell } from "@/components/SiteShell";

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    projectType: "",
    goal: "",
    pages: "",
    references: "",
    timeline: "",
    notes: "",
  });
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [draft,setDraft]=useState("");
  const [feedback, setFeedback] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setDraft("");
    setStatus("submitting");
    setFeedback("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setFeedback(data.error || "Please check the required fields.");
      } else {
        setStatus("success");
        const body=Object.entries(form).filter(([,value])=>value.trim()).map(([key,value])=>key.replace("projectType","Project type").replace(/^./,c=>c.toUpperCase())+": "+value).join("\r\n\r\n")
        const url="mailto:team.brandmint@gmail.com?subject="+encodeURIComponent("ScrollFlow project request · "+form.name.replace(/[\r\n]/g," "))+"&body="+encodeURIComponent(body)
        setDraft(url)
        setFeedback("Request saved. Press Send in your email app to deliver it to BrandMint.")
        window.location.href=url
        setForm({
          name: "",
          email: "",
          projectType: "",
          goal: "",
          pages: "",
          references: "",
          timeline: "",
          notes: "",
        });
      }
    } catch {
      setStatus("error");
      setFeedback("Network error while sending request.");
    }
  };

  return (
    <SiteShell>
      <div className="st-container">
        <div className="faq-layout">
          <div className="faq-sticky">
            <div className="st-eyebrow">The Studio</div>
            <h1 className="st-section-title" style={{ marginTop: 12 }}>
              Want a one-of-a-kind site built for you?
            </h1>
            <p className="st-lead" style={{ marginTop: 16 }}>
              Client work from the team behind ScrollFlow — never published to
              the library. Tell us what you need on the right, or email us
              directly.
            </p>

            <div className="form-card" style={{ marginTop: 28, padding: 24 }}>
              <div className="st-eyebrow" style={{ marginBottom: 8 }}>
                Prefer email?
              </div>
              <a
                href="mailto:team.brandmint@gmail.com"
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "clamp(16px, 4vw, 22px)", overflowWrap:"anywhere",
                  fontWeight: 700,
                  color: "var(--color-bone)",
                  display: "block",
                }}
              >
                team.brandmint@gmail.com
              </a>
              <p style={{ fontSize: 13.5, color: "var(--color-mist)", marginTop: 6 }}>
                We reply within a day or two.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="form-card">
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14 }}>
              <div className="field-group">
                <label htmlFor="c-name" className="field-label">Name</label>
                <input
                  id="c-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Jane Doe"
                  className="field-input"
                />
              </div>
              <div className="field-group">
                <label htmlFor="c-email" className="field-label">Email</label>
                <input
                  id="c-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@email.com"
                  className="field-input"
                />
              </div>
            </div>

            <div className="field-group">
              <label htmlFor="c-type" className="field-label">Project type</label>
              <input
                id="c-type"
                type="text"
                required
                value={form.projectType}
                onChange={(e) => setForm({ ...form, projectType: e.target.value })}
                placeholder="Landing page, portfolio, ecommerce..."
                className="field-input"
              />
            </div>

            <div className="field-group">
              <label htmlFor="c-goal" className="field-label">What does the site need to do?</label>
              <input
                id="c-goal"
                type="text"
                required
                value={form.goal}
                onChange={(e) => setForm({ ...form, goal: e.target.value })}
                placeholder="Launch a product, showcase work, capture leads..."
                className="field-input"
              />
            </div>

            <div className="field-group">
              <label htmlFor="c-pages" className="field-label">Pages needed</label>
              <input
                id="c-pages"
                type="text"
                value={form.pages}
                onChange={(e) => setForm({ ...form, pages: e.target.value })}
                placeholder="Home, about, contact..."
                className="field-input"
              />
            </div>

            <div className="field-group">
              <label htmlFor="c-refs" className="field-label">Style / reference sites</label>
              <input
                id="c-refs"
                type="text"
                value={form.references}
                onChange={(e) => setForm({ ...form, references: e.target.value })}
                placeholder="Links or a quick description"
                className="field-input"
              />
            </div>

            <div className="field-group">
              <label htmlFor="c-timeline" className="field-label">Timeline</label>
              <input
                id="c-timeline"
                type="text"
                value={form.timeline}
                onChange={(e) => setForm({ ...form, timeline: e.target.value })}
                placeholder="e.g. 2 weeks"
                className="field-input"
              />
            </div>

            <div className="field-group">
              <label htmlFor="c-notes" className="field-label">Anything else?</label>
              <textarea
                id="c-notes"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Optional — add anything that helps us scope this."
                className="field-textarea"
              />
            </div>

            <p style={{fontSize:14,marginBottom:12}}>Save your brief and open an email draft to team.brandmint@gmail.com. Send it from your email app.</p>
            {draft && <a href={draft} style={{color:"var(--color-foam)"}}>Reopen email draft ↗</a>}
            {feedback && (
              <p
                style={{
                  marginBottom: 16,
                  fontSize: 13.5,
                  color: status === "error" ? "#ff7b8a" : "var(--color-foam)",
                }}
              >
                {feedback}
              </p>
            )}

            <button
              type="submit"
              disabled={status === "submitting"}
              className="btn-primary"
              style={{ width: "100%" }}
            >
              {status === "submitting" ? "Saving request..." : "Send request"}
            </button>
          </form>
        </div>
      </div>
    </SiteShell>
  );
}

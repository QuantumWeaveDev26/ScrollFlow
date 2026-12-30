"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { TEMPLATES } from "@/data/catalog";
import { prepareDraft } from "@/lib/autoDraft";

export function AutoDraft() {
  const router = useRouter();
  const [status, notify] = useState("");
  const [job, setJob] = useState<AbortController>();
  async function build(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const { brief, selected, ...exact } = Object.fromEntries(
      new FormData(e.currentTarget),
    ) as Record<string, string>;
    const controller = new AbortController();
    setJob(controller);
    try {
      const draft = await prepareDraft(
        TEMPLATES,
        brief,
        selected,
        exact,
        controller.signal,
        notify,
      );
      controller.signal.throwIfAborted();
      const key = crypto.randomUUID();
      sessionStorage.setItem("sf-draft:" + key, JSON.stringify(draft));
      notify("Opening " + draft.slug + "…");
      router.push("/templates/" + draft.slug + "?draft=" + key + "#edit");
    } catch (err) {
      notify(
        controller.signal.aborted
          ? "Cancelled."
          : err instanceof Error
            ? err.message
            : "Please retry.",
      );
      setJob(undefined);
    }
  }
  return (
    <section className="st-container" style={{ paddingTop: 48 }}>
      <div className="st-eyebrow">ScrollFlow AI</div>
      <h1 className="st-section-title" style={{ marginBlock: 18 }}>
        From brief to website
      </h1>
      <form className="form-card" onSubmit={build}>
        <fieldset
          disabled={!!job}
          className="template-fields"
          style={{ border: 0, padding: 0, minWidth: 0 }}
        >
          <label>
            What should your website do?
            <textarea
              name="brief"
              className="field-textarea"
              required
              maxLength={1800}
              placeholder="A Bengaluru architecture studio showcasing residential work and inviting clients to book a consultation."
            />
          </label>
          <label>
            Design
            <select
              name="selected"
              className="field-input"
              style={{ colorScheme: "dark" }}
            >
              <option value="">Automatically compare three templates</option>
              {TEMPLATES.map((t) => (
                <option key={t.slug} value={t.slug}>
                  {t.title}
                </option>
              ))}
            </select>
          </label>
          <details>
            <summary style={{ cursor: "pointer" }}>
              Keep my exact wording (optional)
            </summary>
            <div
              style={{
                display: "grid",
                gap: 12,
                marginTop: 14,
                gridTemplateColumns:
                  "repeat(auto-fit,minmax(min(100%,240px),1fr))",
              }}
            >
              {Object.entries({
                brandTitle: "Brand name",
                headline: "Headline",
                primaryCta: "Button text",
                contactEmail: "Contact email",
              }).map(([key, label]) => (
                <label key={key}>
                  {label}
                  <input
                    className="field-input"
                    type={key === "contactEmail" ? "email" : "text"}
                    name={key}
                    maxLength={150}
                  />
                </label>
              ))}
            </div>
          </details>
          <button className="btn-primary" style={{ justifySelf: "start" }}>
            Build my website →
          </button>
        </fieldset>
        <div role="status" style={{ marginTop: 14 }}>
          {status ||
            "AI writes your copy and checks phone, tablet and desktop layouts. You decide when to publish."}
        </div>
        {job && (
          <button
            type="button"
            className="btn-secondary btn-sm"
            onClick={() => job.abort()}
          >
            Cancel
          </button>
        )}
      </form>
    </section>
  );
}
